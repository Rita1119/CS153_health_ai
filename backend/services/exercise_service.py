"""Exercise logging — JSON file storage (lightweight MVP, no database)."""

from __future__ import annotations

import json
import uuid
from datetime import date, datetime, timezone
from pathlib import Path

from models.exercise import (
    ExerciseHistoryResponse,
    ExerciseLogCreate,
    ExerciseLogEntry,
    ExerciseSummaryResponse,
)
from utils.exercise_calc import calculate_calories_burned

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DATA_FILE = DATA_DIR / "exercises.json"


def _insight_for(activity: str, calories: float, minutes: float) -> str:
    return (
        f"{activity.capitalize()} for {minutes:.0f} min ≈ {calories:.0f} kcal burned. "
        "Pair activity with your meal plan for balanced energy in vs out."
    )


def _load_entries() -> list[dict]:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        return []
    with DATA_FILE.open(encoding="utf-8") as f:
        return json.load(f)


def _save_entries(entries: list[dict]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with DATA_FILE.open("w", encoding="utf-8") as f:
        json.dump(entries, f, indent=2, default=str)


def log_exercise(payload: ExerciseLogCreate) -> ExerciseLogEntry:
    calories = calculate_calories_burned(
        payload.activity,
        payload.duration_minutes,
        payload.weight_kg,
    )
    now = datetime.now(timezone.utc)

    entry = ExerciseLogEntry(
        id=str(uuid.uuid4()),
        activity=payload.activity,
        duration_minutes=payload.duration_minutes,
        weight_kg=payload.weight_kg,
        calories_burned=calories,
        logged_at=now,
        insight=_insight_for(payload.activity, calories, payload.duration_minutes),
    )

    raw = _load_entries()
    raw.append(entry.model_dump(mode="json"))
    _save_entries(raw)

    return entry


def get_history(limit: int = 20) -> ExerciseHistoryResponse:
    raw = _load_entries()
    raw.sort(key=lambda e: e.get("logged_at", ""), reverse=True)
    sliced = raw[:limit]

    entries = [ExerciseLogEntry.model_validate(e) for e in sliced]
    return ExerciseHistoryResponse(entries=entries, total_count=len(raw))


def get_summary() -> ExerciseSummaryResponse:
    raw = _load_entries()
    today = date.today().isoformat()

    today_calories = 0.0
    today_count = 0
    all_time = 0.0

    for row in raw:
        burned = float(row.get("calories_burned", 0))
        all_time += burned
        logged_at = str(row.get("logged_at", ""))
        if logged_at.startswith(today):
            today_calories += burned
            today_count += 1

    return ExerciseSummaryResponse(
        today_calories_burned=round(today_calories, 1),
        today_session_count=today_count,
        all_time_calories_burned=round(all_time, 1),
    )
