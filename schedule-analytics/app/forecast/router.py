from fastapi import APIRouter, Depends

from ..security import require_token
from .model import forecast
from .schemas import ForecastRequest, ForecastResponse

router = APIRouter(prefix="/forecast", tags=["forecast"], dependencies=[Depends(require_token)])


@router.post("", response_model=ForecastResponse)
def create_forecast(request: ForecastRequest):
    return forecast(request)
