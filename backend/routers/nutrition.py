from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from models.nutrition import NutritionAnalysisResponse
from services.nutrition_service import analyze_ingredients
from services.usda_client import USDAClientError

router = APIRouter(prefix="/nutrition", tags=["nutrition"])


class NutritionAnalyzeRequest(BaseModel):
    """Ingredient list from your recipe screen (comma- or newline-separated)."""

    ingredients: str = Field(
        ...,
        min_length=1,
        examples=["chicken, rice, spinach"],
        description="Same string you used for meal planning",
    )


@router.post("/analyze", response_model=NutritionAnalysisResponse)
def analyze_nutrition(body: NutritionAnalyzeRequest) -> NutritionAnalysisResponse:
    """
    Calculate calories, protein, carbs, and fat from ingredients.

    This endpoint does NOT call any LLM — only USDA lookups + Python math.
    """
    try:
        return analyze_ingredients(body.ingredients)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except USDAClientError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Nutrition analysis failed. Check server logs.",
        ) from exc
