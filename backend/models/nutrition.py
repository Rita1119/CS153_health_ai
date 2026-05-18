from pydantic import BaseModel, Field


class NutritionTotals(BaseModel):
    """Macronutrients for a recipe or ingredient list (deterministic math, not AI)."""

    calories: float = Field(ge=0, description="kcal")
    protein_g: float = Field(ge=0, description="grams")
    carbs_g: float = Field(ge=0, description="grams")
    fat_g: float = Field(ge=0, description="grams")


class IngredientNutrition(BaseModel):
    name: str
    fdc_id: int | None = None
    description: str | None = None
    per_100g: NutritionTotals
    note: str | None = None


class NutritionAnalysisResponse(BaseModel):
    ingredients: list[IngredientNutrition]
    totals: NutritionTotals
    assumptions: list[str]
    source: str = "USDA FoodData Central"
