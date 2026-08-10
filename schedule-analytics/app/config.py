import os


def _int(name, default):
    try:
        return int(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default


def _float(name, default):
    try:
        return float(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default


TOKEN = os.environ.get("ANALYTICS_TOKEN", "").strip()
MODEL_DIR = os.environ.get("MODEL_DIR", "models")

FORECAST_DEFAULT_WEEKS = _int("FORECAST_WEEKS", 8)
FORECAST_THIN_HISTORY_WEEKS = _int("FORECAST_THIN_WEEKS", 3)
FORECAST_WEEK_DECAY = _float("FORECAST_DECAY", 0.9)

RISK_MIN_ROWS = _int("RISK_MIN_ROWS", 150)
RISK_MIN_NO_SHOWS = _int("RISK_MIN_NO_SHOWS", 15)
RISK_HOLDOUT_DAYS = _int("RISK_HOLDOUT_DAYS", 30)
RISK_PRIOR_WEIGHT = _float("RISK_PRIOR_WEIGHT", 8.0)
RISK_FALLBACK_RATE = _float("RISK_FALLBACK_RATE", 0.06)
RISK_MEDIUM_BAND = _float("RISK_MEDIUM_BAND", 0.15)
RISK_HIGH_BAND = _float("RISK_HIGH_BAND", 0.35)
