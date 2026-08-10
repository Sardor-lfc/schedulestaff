from datetime import date as DateType
from typing import List, Optional

from pydantic import BaseModel, Field

USER_ID_PATTERN = r"^[A-Za-z0-9_-]{1,64}$"
MAX_ROWS = 100_000


class ShiftRow(BaseModel):
    shiftId: str
    employee: str
    date: DateType
    dayOfWeek: int = Field(ge=0, le=6)
    startHour: float = Field(ge=0, le=24)
    durationHours: float = Field(default=0.0, ge=0, le=24)
    leadDays: Optional[float] = None
    confirmation: str = "pending"
    reminderSent: bool = False
    priorShifts: int = Field(default=0, ge=0)
    priorNoShows: int = Field(default=0, ge=0)
    priorLates: int = Field(default=0, ge=0)
    priorSwapRequests: int = Field(default=0, ge=0)
    hoursScheduledThatWeek: float = Field(default=0.0, ge=0)
    outsideAvailability: Optional[bool] = None
    workType: Optional[str] = None


class TrainingRow(ShiftRow):
    noShow: bool


class TrainRequest(BaseModel):
    userId: str = Field(pattern=USER_ID_PATTERN)
    rows: List[TrainingRow] = Field(max_length=MAX_ROWS)


class ScoreRequest(BaseModel):
    userId: str = Field(pattern=USER_ID_PATTERN)
    rows: List[ShiftRow] = Field(max_length=MAX_ROWS)


class Holdout(BaseModel):
    rows: int
    noShows: int
    auc: Optional[float] = None
    brier: float
    baselineBrier: float
    betterThanBaseline: bool


class TrainResponse(BaseModel):
    userId: str
    status: str
    reason: Optional[str] = None
    rows: int
    noShows: int
    baseRate: float
    trainedAt: str
    holdout: Optional[Holdout] = None


class ScoredShift(BaseModel):
    shiftId: str
    employee: str
    date: DateType
    risk: float
    band: str
    reasons: List[str]


class ScoreResponse(BaseModel):
    userId: str
    source: str
    trainedAt: Optional[str] = None
    shifts: List[ScoredShift]


class ModelInfo(BaseModel):
    userId: str
    trained: bool
    status: Optional[str] = None
    trainedAt: Optional[str] = None
    rows: Optional[int] = None
    baseRate: Optional[float] = None
    holdout: Optional[Holdout] = None
