from datetime import date, datetime

from pydantic import BaseModel, Field


class GoalSetRequest(BaseModel):
    current_weight_kg: float = Field(gt=30, le=300)
    target_weight_kg: float = Field(gt=30, le=300)
    timeline_days: int = Field(ge=7, le=730, description="7 days to 2 years")


class GoalPlanResponse(BaseModel):
    current_weight_kg: float
    target_weight_kg: float
    timeline_days: int
    direction: str
    kg_to_change: float
    total_kcal_change: float
    daily_kcal_adjustment: float
    daily_deficit: float
    daily_surplus: float
    weekly_kg_change: float
    projected_end_date: date
    insights: list[str]
    today_exercise_calories: float | None = None
    exercise_note: str | None = None
    updated_at: datetime | None = None
