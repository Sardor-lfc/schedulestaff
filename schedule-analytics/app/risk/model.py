# trains and scores the no-show model. if there isn't enough history, or the
# fitted model can't beat the plain rate, we keep using the plain rate.

from datetime import datetime, timedelta, timezone

import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import brier_score_loss, roc_auc_score

from .. import config
from . import store
from .features import to_matrix
from .schemas import Holdout, ModelInfo, ScoreResponse, ScoredShift, TrainResponse

MIN_HOLDOUT_ROWS = 20
TAIL_SPLIT = 0.8


def _now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _clamp(value, low=0.01, high=0.99):
    return max(low, min(high, value))


# their own miss rate blended with the house average. the weight decides how much
# history it takes to be judged on your own record, so one bad first shift is
# not 100% risk.
def baseline_probability(row, base_rate):
    weight = config.RISK_PRIOR_WEIGHT
    probability = (row.priorNoShows + weight * base_rate) / (row.priorShifts + weight)

    confirmation = (row.confirmation or "pending").lower()
    if confirmation == "declined":
        probability = max(probability, 0.8)
    elif confirmation == "confirmed":
        probability *= 0.6
    elif row.reminderSent:
        probability *= 1.2

    return _clamp(probability)


def band(probability):
    if probability < config.RISK_MEDIUM_BAND:
        return "low"
    if probability < config.RISK_HIGH_BAND:
        return "medium"
    return "high"


def reasons_for(row):
    found = []
    confirmation = (row.confirmation or "pending").lower()

    if confirmation == "declined":
        found.append("replied no to the shift reminder")
    elif row.reminderSent and confirmation == "pending":
        found.append("reminder sent but they have not replied")

    if row.priorShifts == 0:
        found.append("no shift history for this person yet")
    elif row.priorShifts >= 5:
        if row.priorNoShows / row.priorShifts >= 0.2:
            found.append(f"missed {row.priorNoShows} of their last {row.priorShifts} shifts")
        if row.priorLates / row.priorShifts >= 0.3:
            found.append("turns up late a lot")
        if row.priorSwapRequests >= 3:
            found.append("often asks to swap out of shifts")

    if row.outsideAvailability:
        found.append("scheduled outside the hours they said they are free")

    if row.startHour <= 7:
        found.append("early start")
    elif row.startHour >= 21:
        found.append("late night start")

    if row.leadDays is not None and row.leadDays <= 1:
        found.append("only put on the schedule at the last minute")

    if row.hoursScheduledThatWeek >= 45:
        found.append(f"already on {round(row.hoursScheduledThatWeek)}h that week")

    return found[:4]


def _estimator():
    return HistGradientBoostingClassifier(
        max_iter=200,
        learning_rate=0.06,
        max_leaf_nodes=15,
        min_samples_leaf=20,
        l2_regularization=1.0,
        random_state=17,
    )


def _matrix(rows):
    return np.array(to_matrix(rows), dtype=float)


def _labels(rows):
    return np.array([1 if row.noShow else 0 for row in rows], dtype=int)


# look up where class 1 landed rather than assuming column 1. right nearly always,
# and silently backwards the day it isn't.
def _predict(estimator, rows):
    column = list(estimator.classes_).index(1)
    return estimator.predict_proba(_matrix(rows))[:, column]


def _usable(train_rows, holdout_rows):
    if len(holdout_rows) < MIN_HOLDOUT_ROWS or not train_rows:
        return False
    train_positives = sum(1 for row in train_rows if row.noShow)
    holdout_positives = sum(1 for row in holdout_rows if row.noShow)
    return 0 < train_positives < len(train_rows) and 0 < holdout_positives < len(holdout_rows)


def _split(rows):
    ordered = sorted(rows, key=lambda row: row.date)

    # split on date, not at random. a random split lets it see next tuesday while
    # predicting last tuesday, which flatters it.
    cutoff = ordered[-1].date - timedelta(days=config.RISK_HOLDOUT_DAYS)
    train_rows = [row for row in ordered if row.date <= cutoff]
    holdout_rows = [row for row in ordered if row.date > cutoff]
    if _usable(train_rows, holdout_rows):
        return train_rows, holdout_rows

    edge = int(len(ordered) * TAIL_SPLIT)
    train_rows, holdout_rows = ordered[:edge], ordered[edge:]
    if _usable(train_rows, holdout_rows):
        return train_rows, holdout_rows

    return ordered, []


def _blocked_reason(total, positives):
    if total < config.RISK_MIN_ROWS:
        return (
            f"only {total} finished shifts on record, "
            f"a model needs at least {config.RISK_MIN_ROWS}"
        )
    if positives < config.RISK_MIN_NO_SHOWS:
        return (
            f"only {positives} no-shows on record, "
            f"a model needs at least {config.RISK_MIN_NO_SHOWS}"
        )
    if positives == total:
        return "every shift on record is a no-show, there is nothing to tell apart"
    return None


def _evaluate(train_rows, holdout_rows, base_rate):
    trial = _estimator()
    trial.fit(_matrix(train_rows), _labels(train_rows))

    truth = _labels(holdout_rows)
    predicted = _predict(trial, holdout_rows)
    # what the plain rate would have said for the same shifts, to measure against
    guessed = np.array([baseline_probability(row, base_rate) for row in holdout_rows])

    brier = float(brier_score_loss(truth, predicted))
    baseline_brier = float(brier_score_loss(truth, guessed))

    auc = None
    if 0 < truth.sum() < len(truth):
        auc = float(roc_auc_score(truth, predicted))

    return Holdout(
        rows=len(holdout_rows),
        noShows=int(truth.sum()),
        auc=auc,
        brier=round(brier, 4),
        baselineBrier=round(baseline_brier, 4),
        betterThanBaseline=brier < baseline_brier,
    )


def train(user_id, rows):
    total = len(rows)
    positives = sum(1 for row in rows if row.noShow)
    base_rate = positives / total if total else config.RISK_FALLBACK_RATE

    artifact = {
        "trainedAt": _now(),
        "baseRate": base_rate,
        "rows": total,
        "noShows": positives,
        "estimator": None,
        "useModel": False,
        "status": "baseline",
        "reason": _blocked_reason(total, positives),
        "holdout": None,
    }

    if artifact["reason"] is None:
        train_rows, holdout_rows = _split(rows)

        if holdout_rows:
            holdout = _evaluate(train_rows, holdout_rows, base_rate)
            artifact["holdout"] = holdout
            # only keep it if it beat the plain rate. a model worse than a rule of
            # thumb is worse than nothing, people believe it.
            if holdout.betterThanBaseline:
                final = _estimator()
                # refit on everything now the split has answered whether it's worth using
                final.fit(_matrix(rows), _labels(rows))
                artifact["estimator"] = final
                artifact["useModel"] = True
                artifact["status"] = "model"
            else:
                artifact["reason"] = (
                    "the fitted model scored worse than the simple rate on held back "
                    "shifts, so we are staying on the simple rate"
                )
        else:
            artifact["reason"] = (
                "not enough spread in the history to hold any shifts back and check "
                "the model, so we are staying on the simple rate"
            )

    store.save(user_id, artifact)

    return TrainResponse(
        userId=user_id,
        status=artifact["status"],
        reason=artifact["reason"],
        rows=total,
        noShows=positives,
        baseRate=round(base_rate, 4),
        trainedAt=artifact["trainedAt"],
        holdout=artifact["holdout"],
    )


def score(user_id, rows):
    artifact = store.load(user_id)

    if not rows:
        return ScoreResponse(
            userId=user_id,
            source="none",
            trainedAt=artifact["trainedAt"] if artifact else None,
            shifts=[],
        )

    if artifact is None:
        source = "baseline"
        trained_at = None
        probabilities = [baseline_probability(row, config.RISK_FALLBACK_RATE) for row in rows]
    elif artifact["useModel"]:
        source = "model"
        trained_at = artifact["trainedAt"]
        probabilities = _predict(artifact["estimator"], rows)
    else:
        source = "baseline"
        trained_at = artifact["trainedAt"]
        probabilities = [baseline_probability(row, artifact["baseRate"]) for row in rows]

    scored = []
    for row, probability in zip(rows, probabilities):
        value = round(float(probability), 3)
        scored.append(
            ScoredShift(
                shiftId=row.shiftId,
                employee=row.employee,
                date=row.date,
                risk=value,
                band=band(value),
                reasons=reasons_for(row),
            )
        )

    scored.sort(key=lambda entry: entry.risk, reverse=True)

    return ScoreResponse(userId=user_id, source=source, trainedAt=trained_at, shifts=scored)


def info(user_id):
    artifact = store.load(user_id)
    if artifact is None:
        return ModelInfo(userId=user_id, trained=False)

    return ModelInfo(
        userId=user_id,
        trained=True,
        status=artifact["status"],
        trainedAt=artifact["trainedAt"],
        rows=artifact["rows"],
        baseRate=round(artifact["baseRate"], 4),
        holdout=artifact["holdout"],
    )
