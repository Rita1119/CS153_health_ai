"""
Calorie burn estimates using MET values (Compendium of Physical Activities).

Formula (deterministic, no AI):
  calories = MET × weight_kg × duration_hours
"""

from typing import Literal

ActivityType = Literal["walking", "jogging", "cycling", "gym"]

# MET = metabolic equivalent of task
MET_BY_ACTIVITY: dict[ActivityType, float] = {
    "walking": 3.5,
    "jogging": 7.0,
    "cycling": 6.8,
    "gym": 5.0,
}


def calculate_calories_burned(
    activity: ActivityType,
    duration_minutes: float,
    weight_kg: float,
) -> float:
    met = MET_BY_ACTIVITY[activity]
    hours = duration_minutes / 60.0
    return round(met * weight_kg * hours, 1)
