export type NutritionTotals = {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export type IngredientNutrition = {
  name: string;
  fdc_id: number | null;
  description: string | null;
  per_100g: NutritionTotals;
  note: string | null;
};

export type NutritionAnalysis = {
  ingredients: IngredientNutrition[];
  totals: NutritionTotals;
  assumptions: string[];
  source: string;
};
