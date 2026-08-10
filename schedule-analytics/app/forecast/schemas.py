from datetime import date as DateType
from typing import List, Optional

from pydantic import BaseModel, Field, model_validator

MAX_HORIZON_DAYS = 31
MAX_OBSERVATIONS = 200_000


class Observation(BaseModel):
    date: DateType
    hour: int = Field(ge=0, le=23)
    headcount: float = Field(ge=0)


class ForecastRequest(BaseModel):
    observations: List[Observation]
    start: DateType
    end: DateType
    openFrom: int = Field(default=0, ge=0, le=23)
    openTo: int = Field(default=24, ge=1, le=24)
    weeks: int = Field(default=8, ge=1, le=52)
    country: Optional[str] = None
    safetyMargin: float = Field(default=0.0, ge=0.0, le=1.0)
    minHeadcount: int = Field(default=0, ge=0, le=50)

    @model_validator(mode="after")
    def check_ranges(self):
        if self.end < self.start:
            raise ValueError("end must not be before start")
        if (self.end - self.start).days + 1 > MAX_HORIZON_DAYS:
            raise ValueError(f"horizon must be {MAX_HORIZON_DAYS} days or fewer")
        if self.openTo <= self.openFrom:
            raise ValueError("openTo must be after openFrom")
        if len(self.observations) > MAX_OBSERVATIONS:
            raise ValueError("too many observations in one request")
        return self


class HourForecast(BaseModel):
    hour: int
    headcount: int
    low: int
    high: int
    samples: int
    confidence: str


class Block(BaseModel):
    start: str
    end: str
    headcount: int


class DayForecast(BaseModel):
    date: DateType
    dayOfWeek: int
    holiday: Optional[str] = None
    peak: int
    staffHours: float
    hours: List[HourForecast]
    blocks: List[Block]


class ForecastResponse(BaseModel):
    method: str
    weeksUsed: int
    observedDays: int
    days: List[DayForecast]
    warnings: List[str]
