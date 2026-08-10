# forecasts headcount per hour from what people worked before. weekday and hour
# average, recent weeks weighted heavier, holidays scaled if we have any to
# compare against.

import math
from collections import defaultdict
from datetime import timedelta

from .. import config
from .schemas import Block, DayForecast, ForecastResponse, HourForecast

HIGH_CONFIDENCE_SAMPLES = 4
HIGH_CONFIDENCE_SPREAD = 0.35
MEDIUM_CONFIDENCE_SAMPLES = 3
MEDIUM_CONFIDENCE_SPREAD = 0.6


# python's round sends 2.5 to 2, which is wrong for counting people
def _round(value):
    return int(math.floor(value + 0.5))


# python weeks start monday, javascript starts sunday. everything here uses
# sunday so node and the rest of the app agree.
def _dow(day):
    return (day.weekday() + 1) % 7


def _hhmm(hour):
    return f"{hour:02d}:00"


def _holiday_calendar(country, years):
    if not country:
        return None
    try:
        import holidays
        return holidays.country_holidays(country.upper(), years=sorted(years))
    # unknown country code. treat it as no calendar rather than dying.
    except Exception:
        return None


def _build_grid(observations, open_from, open_to, weeks):
    in_window = [o for o in observations if open_from <= o.hour < open_to]
    if not in_window:
        return {}, [], 0

    latest = max(o.date for o in in_window)
    oldest_allowed = latest - timedelta(days=weeks * 7 - 1)

    cells = defaultdict(float)
    for o in in_window:
        if o.date >= oldest_allowed:
            cells[(o.date, o.hour)] += o.headcount

    if not cells:
        return {}, [], 0

    first = min(day for day, _ in cells)
    days = []
    cursor = first
    while cursor <= latest:
        days.append(cursor)
        cursor += timedelta(days=1)

    # fill every hour, not just the ones we got. an hour nobody worked is a real
    # zero, and leaving it out would make every quiet hour look busy.
    grid = {}
    for day in days:
        for hour in range(open_from, open_to):
            grid[(day, hour)] = cells.get((day, hour), 0.0)

    weeks_used = math.ceil(((latest - first).days + 1) / 7)
    return grid, days, weeks_used


def _day_totals(grid, days, open_from, open_to):
    totals = {}
    for day in days:
        totals[day] = sum(grid[(day, hour)] for hour in range(open_from, open_to))
    return totals


def _holiday_ratio(day_totals, calendar):
    if not calendar:
        return None

    normal = defaultdict(list)
    holiday_days = []
    for day, total in day_totals.items():
        if day in calendar:
            holiday_days.append(day)
        else:
            normal[_dow(day)].append(total)

    ratios = []
    for day in holiday_days:
        peers = normal.get(_dow(day), [])
        if not peers:
            continue
        baseline = sum(peers) / len(peers)
        if baseline <= 0:
            continue
        # how much quieter a past holiday ran than a normal day of that weekday
        ratios.append(day_totals[day] / baseline)

    if not ratios:
        return None
    return sum(ratios) / len(ratios)


def _profile(grid, days, open_from, open_to, latest):
    weight_sum = defaultdict(float)
    value_sum = defaultdict(float)
    square_sum = defaultdict(float)
    counts = defaultdict(int)

    for day in days:
        weeks_ago = (latest - day).days // 7
        # last week counts full, the one before 0.9, and so on back
        weight = config.FORECAST_WEEK_DECAY ** weeks_ago
        dow = _dow(day)
        for hour in range(open_from, open_to):
            value = grid[(day, hour)]
            key = (dow, hour)
            weight_sum[key] += weight
            value_sum[key] += weight * value
            square_sum[key] += weight * value * value
            counts[key] += 1

    profile = {}
    for key, total_weight in weight_sum.items():
        if total_weight <= 0:
            continue
        mean = value_sum[key] / total_weight
        variance = max(0.0, square_sum[key] / total_weight - mean * mean)
        profile[key] = (mean, math.sqrt(variance), counts[key])
    return profile


def _confidence(mean, spread, samples):
    if samples == 0:
        return "none"
    if samples < 2:
        return "low"

    relative = spread / mean if mean > 0 else 0.0
    if samples >= HIGH_CONFIDENCE_SAMPLES and relative <= HIGH_CONFIDENCE_SPREAD:
        return "high"
    if samples >= MEDIUM_CONFIDENCE_SAMPLES and relative <= MEDIUM_CONFIDENCE_SPREAD:
        return "medium"
    return "low"


# neighbouring hours needing the same number become one block. a quiet hour in
# the middle breaks the run so a block never spans a closed period.
def _collapse(hours):
    runs = []
    current = None

    for entry in hours:
        if entry.headcount <= 0:
            current = None
            continue
        if current and current["headcount"] == entry.headcount and current["end"] == entry.hour:
            current["end"] = entry.hour + 1
            continue
        current = {"start": entry.hour, "end": entry.hour + 1, "headcount": entry.headcount}
        runs.append(current)

    return [
        Block(start=_hhmm(run["start"]), end=_hhmm(run["end"]), headcount=run["headcount"])
        for run in runs
    ]


def forecast(request):
    warnings = []

    horizon = []
    cursor = request.start
    while cursor <= request.end:
        horizon.append(cursor)
        cursor += timedelta(days=1)

    grid, days, weeks_used = _build_grid(
        request.observations, request.openFrom, request.openTo, request.weeks
    )

    if not days:
        warnings.append("No history to learn from yet, so every day comes back empty.")
        return ForecastResponse(
            method="seasonal-average",
            weeksUsed=0,
            observedDays=0,
            days=[
                DayForecast(
                    date=day,
                    dayOfWeek=_dow(day),
                    holiday=None,
                    peak=0,
                    staffHours=0.0,
                    hours=[],
                    blocks=[],
                )
                for day in horizon
            ],
            warnings=warnings,
        )

    latest = days[-1]
    years = {day.year for day in days} | {day.year for day in horizon}
    calendar = _holiday_calendar(request.country, years)
    if request.country and calendar is None:
        warnings.append(
            f"No holiday calendar for {request.country}, so holidays are treated as normal days."
        )

    totals = _day_totals(grid, days, request.openFrom, request.openTo)
    ratio = _holiday_ratio(totals, calendar)
    profile = _profile(grid, days, request.openFrom, request.openTo, latest)

    if weeks_used < config.FORECAST_THIN_HISTORY_WEEKS:
        warnings.append(
            f"Only {weeks_used} week(s) of history, these numbers are a rough guess."
        )

    missed_holidays = []
    out_days = []

    for day in horizon:
        holiday_name = None
        day_ratio = 1.0
        if calendar and day in calendar:
            holiday_name = str(calendar.get(day))
            if ratio is None:
                missed_holidays.append(holiday_name)
            else:
                day_ratio = ratio

        dow = _dow(day)
        hours = []

        for hour in range(request.openFrom, request.openTo):
            mean, spread, samples = profile.get((dow, hour), (0.0, 0.0, 0))
            expected = mean * day_ratio * (1 + request.safetyMargin)

            headcount = _round(expected)
            if mean > 0 and headcount < request.minHeadcount:
                headcount = request.minHeadcount

            low = max(0, _round(expected - spread))
            high = max(headcount, _round(expected + spread))

            hours.append(
                HourForecast(
                    hour=hour,
                    headcount=headcount,
                    low=min(low, headcount),
                    high=high,
                    samples=samples,
                    confidence=_confidence(mean, spread, samples),
                )
            )

        out_days.append(
            DayForecast(
                date=day,
                dayOfWeek=dow,
                holiday=holiday_name,
                peak=max((h.headcount for h in hours), default=0),
                staffHours=float(sum(h.headcount for h in hours)),
                hours=hours,
                blocks=_collapse(hours),
            )
        )

    if missed_holidays:
        names = ", ".join(sorted(set(missed_holidays)))
        warnings.append(
            f"{names} falls in this range but there is no past holiday to compare with, "
            "so it is forecast like a normal day."
        )

    return ForecastResponse(
        method="seasonal-average",
        weeksUsed=weeks_used,
        observedDays=len(days),
        days=out_days,
        warnings=warnings,
    )
