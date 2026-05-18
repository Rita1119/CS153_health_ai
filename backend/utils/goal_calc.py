"""
Weight goal math — deterministic only (no AI).

Rule of thumb used in many fitness apps:
  ~7,700 kcal ≈ 1 kg of body weight change
"""

from dataclasses import dataclass
from datetime import date, timedelta

KCAL_PER_KG = 7700
MAX_SAFE_KG_PER_WEEK = 1.0


@dataclass
class GoalCalculation:
    direction: str  # "lose" | "gain" | "maintain"
    kg_to_change: float
    total_kcal_change: float
    daily_kcal_adjustment: float
    daily_deficit: float
    daily_surplus: float
    weekly_kg_change: float
    projected_end_date: date
    insights: list[str]


def calculate_goal_plan(
    current_weight_kg: float,
    target_weight_kg: float,
    timeline_days: int,
) -> GoalCalculation:
    if timeline_days < 1:
        raise ValueError("Timeline must be at least 1 day.")

    kg_to_change = round(target_weight_kg - current_weight_kg, 2)
    total_kcal_change = kg_to_change * KCAL_PER_KG
    daily_adjustment = total_kcal_change / timeline_days
    weekly_kg_change = kg_to_change / (timeline_days / 7)
    projected_end = date.today() + timedelta(days=timeline_days)

    insights: list[str] = []

    if abs(kg_to_change) < 0.1:
        direction = "maintain"
        daily_deficit = 0.0
        daily_surplus = 0.0
        insights.append("Your target is close to your current weight — focus on consistency.")
    elif kg_to_change < 0:
        direction = "lose"
        daily_deficit = abs(daily_adjustment)
        daily_surplus = 0.0
        insights.append(
            f"To lose {abs(kg_to_change):.1f} kg in {timeline_days} days, "
            f"aim for about {daily_deficit:.0f} kcal/day below maintenance on average."
        )
    else:
        direction = "gain"
        daily_deficit = 0.0
        daily_surplus = daily_adjustment
        insights.append(
            f"To gain {kg_to_change:.1f} kg in {timeline_days} days, "
            f"aim for about {daily_surplus:.0f} kcal/day above maintenance on average."
        )

    if abs(weekly_kg_change) > MAX_SAFE_KG_PER_WEEK:
        insights.append(
            f"Pace is ~{abs(weekly_kg_change):.1f} kg/week — consider a longer timeline "
            f"(>{MAX_SAFE_KG_PER_WEEK:.0f} kg/week can be hard to sustain)."
        )
    else:
        insights.append(
            f"Projected pace: ~{abs(weekly_kg_change):.2f} kg/week over {timeline_days} days."
        )

    return GoalCalculation(
        direction=direction,
        kg_to_change=kg_to_change,
        total_kcal_change=round(total_kcal_change, 0),
        daily_kcal_adjustment=round(daily_adjustment, 1),
        daily_deficit=round(daily_deficit, 1),
        daily_surplus=round(daily_surplus, 1),
        weekly_kg_change=round(weekly_kg_change, 2),
        projected_end_date=projected_end,
        insights=insights,
    )
