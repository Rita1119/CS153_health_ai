from fastapi import APIRouter, HTTPException

from models.goals import GoalPlanResponse, GoalSetRequest
from services import goal_service

router = APIRouter(prefix="/goals", tags=["goals"])


@router.post("/set", response_model=GoalPlanResponse)
def set_goal(body: GoalSetRequest) -> GoalPlanResponse:
    """Save weight goal and return deterministic calorie targets."""
    try:
        return goal_service.set_goal(body)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/current", response_model=GoalPlanResponse)
def get_current_goal() -> GoalPlanResponse:
    plan = goal_service.get_current_goal()
    if not plan:
        raise HTTPException(status_code=404, detail="No goal set yet.")
    return plan
