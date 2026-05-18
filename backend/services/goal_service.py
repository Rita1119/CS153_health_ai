"""Weight goal storage and deterministic projections."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

from models.goals import GoalPlanResponse, GoalSetRequest
from services import exercise_service
from utils.goal_calc import calculate_goal_plan

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
GOALS_FILE = DATA_DIR / "goals.json"


def _load_goal() -> dict | None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not GOALS_FILE.exists():
        return None
    with GOALS_FILE.open(encoding="utf-8") as f:
        return json.load(f)


def _save_goal(data: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with GOALS_FILE.open("w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, default=str)


def _build_response(stored: dict) -> GoalPlanResponse:
    calc = calculate_goal_plan(
        stored["current_weight_kg"],
        stored["target_weight_kg"],
        stored["timeline_days"],
    )

    today_burned: float | None = None
    exercise_note: str | None = None

    try:
        summary = exercise_service.get_summary()
        today_burned = summary.today_calories_burned
        if calc.daily_deficit > 0 and today_burned > 0:
            remaining = max(calc.daily_deficit - today_burned, 0)
            exercise_note = (
                f"Today you logged {today_burned:.0f} kcal burned. "
                f"Roughly {remaining:.0f} kcal still to offset via diet for today's deficit target."
            )
        elif calc.daily_surplus > 0 and today_burned > 0:
            exercise_note = (
                f"Today you burned {today_burned:.0f} kcal — add that to food intake "
                f"when aiming for +{calc.daily_surplus:.0f} kcal surplus."
            )
    except Exception:
        pass

    return GoalPlanResponse(
        current_weight_kg=stored["current_weight_kg"],
        target_weight_kg=stored["target_weight_kg"],
        timeline_days=stored["timeline_days"],
        direction=calc.direction,
        kg_to_change=calc.kg_to_change,
        total_kcal_change=calc.total_kcal_change,
        daily_kcal_adjustment=calc.daily_kcal_adjustment,
        daily_deficit=calc.daily_deficit,
        daily_surplus=calc.daily_surplus,
        weekly_kg_change=calc.weekly_kg_change,
        projected_end_date=calc.projected_end_date,
        insights=calc.insights,
        today_exercise_calories=today_burned,
        exercise_note=exercise_note,
        updated_at=stored.get("updated_at"),
    )


def set_goal(payload: GoalSetRequest) -> GoalPlanResponse:
    now = datetime.now(timezone.utc).isoformat()
    stored = {
        "current_weight_kg": payload.current_weight_kg,
        "target_weight_kg": payload.target_weight_kg,
        "timeline_days": payload.timeline_days,
        "updated_at": now,
    }
    _save_goal(stored)
    return _build_response(stored)


def get_current_goal() -> GoalPlanResponse | None:
    stored = _load_goal()
    if not stored:
        return None
    return _build_response(stored)
