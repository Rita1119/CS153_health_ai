from fastapi import APIRouter, HTTPException, Query

from models.exercise import (
    ExerciseHistoryResponse,
    ExerciseLogCreate,
    ExerciseLogEntry,
    ExerciseSummaryResponse,
)
from services import exercise_service

router = APIRouter(prefix="/exercise", tags=["exercise"])


@router.post("/log", response_model=ExerciseLogEntry)
def log_exercise(body: ExerciseLogCreate) -> ExerciseLogEntry:
    """Log a workout from user-entered duration and weight (no wearables)."""
    return exercise_service.log_exercise(body)


@router.get("/history", response_model=ExerciseHistoryResponse)
def exercise_history(
    limit: int = Query(default=20, ge=1, le=100),
) -> ExerciseHistoryResponse:
    return exercise_service.get_history(limit=limit)


@router.get("/summary", response_model=ExerciseSummaryResponse)
def exercise_summary() -> ExerciseSummaryResponse:
    return exercise_service.get_summary()
