import { NextResponse } from "next/server";
import { generateMealPlanFromApi } from "@/lib/meal-plan";

export async function POST(request: Request) {
  let body: { ingredients?: string; goal?: string };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const ingredients = body.ingredients?.trim();
  const goal = body.goal?.trim();

  if (!ingredients) {
    return NextResponse.json(
      { error: "Please enter at least one ingredient." },
      { status: 400 }
    );
  }

  if (!goal) {
    return NextResponse.json({ error: "Please select a health goal." }, { status: 400 });
  }

  try {
    const mealPlan = await generateMealPlanFromApi(ingredients, goal);
    return NextResponse.json({ mealPlan });
  } catch (err) {
    console.error("Meal plan error:", err);
    return NextResponse.json(
      {
        error:
          "Could not fetch recipes. Check your internet connection and try ingredients like chicken, rice, or egg.",
      },
      { status: 500 }
    );
  }
}
