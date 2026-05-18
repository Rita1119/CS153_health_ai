type MealSummary = {
  id: string;
  name: string;
};

type TheMealDbFilterResponse = {
  meals: Array<{ idMeal: string; strMeal: string }> | null;
};

const GOAL_TIPS: Record<string, string> = {
  "Lose Weight": "Prefer lighter portions, more vegetables, and minimal added oils.",
  "Gain Muscle": "Include protein in each meal and eat enough calories to support recovery.",
  "Maintain Health": "Balance protein, fiber, and whole foods across the day.",
};

function parseIngredientList(raw: string): string[] {
  return raw
    .split(/[,;\n]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 5);
}

async function fetchMealsForIngredient(ingredient: string): Promise<MealSummary[]> {
  const url = `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ingredient)}`;

  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) return [];

  const data = (await res.json()) as TheMealDbFilterResponse;
  if (!data.meals?.length) return [];

  return data.meals.slice(0, 3).map((m) => ({
    id: m.idMeal,
    name: m.strMeal,
  }));
}

function uniqueMeals(meals: MealSummary[]): MealSummary[] {
  const seen = new Set<string>();
  return meals.filter((m) => {
    if (seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });
}

export async function generateMealPlanFromApi(
  ingredientsRaw: string,
  goal: string
): Promise<string> {
  const ingredients = parseIngredientList(ingredientsRaw);
  const lists = await Promise.all(ingredients.map(fetchMealsForIngredient));
  const pool = uniqueMeals(lists.flat());

  const tip = GOAL_TIPS[goal] ?? GOAL_TIPS["Maintain Health"];

  if (pool.length === 0) {
    return [
      "One-day meal plan",
      "----------------",
      "",
      `Ingredients: ${ingredients.join(", ")}`,
      `Goal: ${goal}`,
      "",
      "Breakfast",
      `- Simple bowl with ${ingredients[0] ?? "your main ingredient"}, herbs, and a light seasoning.`,
      "",
      "Lunch",
      `- Stir-fry or salad combining ${ingredients.slice(0, 2).join(" and ") || "what you have on hand"}.`,
      "",
      "Dinner",
      `- Warm plate: ${ingredients[ingredients.length - 1] ?? "remaining ingredients"} with rice or greens if available.`,
      "",
      "Balance note",
      `- ${tip}`,
      "",
      "(No matching recipes found in TheMealDB for these names — try common words like chicken, rice, egg, tomato.)",
    ].join("\n");
  }

  const [breakfast, lunch, dinner] = [
    pool[0],
    pool[1] ?? pool[0],
    pool[2] ?? pool[pool.length - 1],
  ];

  const lines = [
    "One-day meal plan",
    "----------------",
    "",
    `Ingredients: ${ingredients.join(", ")}`,
    `Goal: ${goal}`,
    "",
    "Breakfast",
    `- ${breakfast.name}`,
    `  https://www.themealdb.com/meal/${breakfast.id}`,
    "",
    "Lunch",
    `- ${lunch.name}`,
    `  https://www.themealdb.com/meal/${lunch.id}`,
    "",
    "Dinner",
    `- ${dinner.name}`,
    `  https://www.themealdb.com/meal/${dinner.id}`,
    "",
    "Balance note",
    `- ${tip}`,
    "",
    "Recipes from TheMealDB (free, no API key).",
  ];

  return lines.join("\n");
}
