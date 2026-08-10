from fastapi import APIRouter, Depends, Path

from ..security import require_token
from .model import info, score, train
from .schemas import (
    USER_ID_PATTERN,
    ModelInfo,
    ScoreRequest,
    ScoreResponse,
    TrainRequest,
    TrainResponse,
)

router = APIRouter(prefix="/risk", tags=["risk"], dependencies=[Depends(require_token)])


@router.post("/train", response_model=TrainResponse)
def train_model(request: TrainRequest):
    return train(request.userId, request.rows)


@router.post("/score", response_model=ScoreResponse)
def score_shifts(request: ScoreRequest):
    return score(request.userId, request.rows)


@router.get("/model/{user_id}", response_model=ModelInfo)
def model_info(user_id: str = Path(pattern=USER_ID_PATTERN)):
    return info(user_id)
