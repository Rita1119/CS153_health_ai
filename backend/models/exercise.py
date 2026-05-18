from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

ActivityType = Literal["walking", "jogging", "cycling", "gym"]


class ExerciseLogCreate(BaseModel):
    """What the user types in — no hardware required."""

    activity: ActivityType
    duration_minutes: float = Field(gt=0, le=600, description="1–600 minutes")
    weight_kg: float = Field(default=70, gt=30, le=300, description="Used for calorie estimate")


class ExerciseLogEntry(BaseModel):
    id: str
    activity: ActivityType
    duration_minutes: float
    weight_kg: float
    calories_burned: float
    logged_at: datetime
    insight: str


class ExerciseHistoryResponse(BaseModel):
    entries: list[ExerciseLogEntry]
    total_count: int


class ExerciseSummaryResponse(BaseModel):
    today_calories_burned: float
    today_session_count: int
    all_time_calories_burned: float
