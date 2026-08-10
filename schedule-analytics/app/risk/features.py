# one row into the numbers the model reads. order is fixed by FEATURE_NAMES, and
# train and score both come through here so the columns line up.

import math

FEATURE_NAMES = [
    "startHour",
    "durationHours",
    "dayOfWeek",
    "isWeekend",
    "leadDays",
    "confirmed",
    "declined",
    "reminderSent",
    "priorShifts",
    "priorNoShowRate",
    "priorLateRate",
    "priorSwapRate",
    "hoursScheduledThatWeek",
    "outsideAvailability",
    "partTime",
]


# nan, not 0. never missed a shift and never worked one are different things,
# and the model handles nan on its own.
def _rate(count, total):
    if total <= 0:
        return math.nan
    return count / total


def _flag(value):
    if value is None:
        return math.nan
    return 1.0 if value else 0.0


def row_to_vector(row):
    confirmation = (row.confirmation or "pending").lower()
    part_time = None if not row.workType else row.workType == "Part-time"

    return [
        float(row.startHour),
        float(row.durationHours),
        float(row.dayOfWeek),
        1.0 if row.dayOfWeek in (0, 6) else 0.0,
        math.nan if row.leadDays is None else float(row.leadDays),
        1.0 if confirmation == "confirmed" else 0.0,
        1.0 if confirmation == "declined" else 0.0,
        1.0 if row.reminderSent else 0.0,
        float(row.priorShifts),
        _rate(row.priorNoShows, row.priorShifts),
        _rate(row.priorLates, row.priorShifts),
        _rate(row.priorSwapRequests, row.priorShifts),
        float(row.hoursScheduledThatWeek),
        _flag(row.outsideAvailability),
        _flag(part_time),
    ]


def to_matrix(rows):
    return [row_to_vector(row) for row in rows]
