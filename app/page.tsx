"use client";

import { useState } from "react";
import { BackendStatusBanner } from "@/components/BackendStatusBanner";
import { ExerciseSection } from "@/components/ExerciseSection";
import { GoalsSection } from "@/components/GoalsSection";
import { NutritionCards } from "@/components/NutritionCards";
import type { NutritionAnalysis } from "@/lib/nutrition-types";
import { formatApiError } from "@/lib/format-api-error";

export default function Home() {
  const [ingredients, setIngredients] = useState("");
  const [goal, setGoal] = useState("Lose Weight");
  const [mealPlan, setMealPlan] = useState("");
  const [nutrition, setNutrition] = useState<NutritionAnalysis | null>(null);
  const [error, setError] = useState("");
  const [nutritionWarning, setNutritionWarning] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleGenerate() {
    const trimmed = ingredients.trim();
    if (!trimmed) {
      setError("Please enter at least one ingredient.");
      setMealPlan("");
      setNutrition(null);
      return;
    }

    setIsLoading(true);
    setError("");
    setNutritionWarning("");
    setMealPlan("");
    setNutrition(null);

    try {
      const [mealResponse, nutritionResponse] = await Promise.all([
        fetch("/api/meal-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ingredients: trimmed, goal }),
        }),
        fetch("/api/nutrition/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ingredients: trimmed }),
        }),
      ]);

      const mealData = (await mealResponse.json()) as {
        mealPlan?: string;
        error?: string;
      };
      const nutritionData = (await nutritionResponse.json()) as NutritionAnalysis & {
        error?: string;
        detail?: string;
      };

      if (!mealResponse.ok) {
        setError(mealData.error ?? "Could not generate meal plan.");
        return;
      }

      setMealPlan(mealData.mealPlan ?? "");

      if (nutritionResponse.ok) {
        setNutrition(nutritionData);
      } else {
        setNutritionWarning(
          formatApiError(nutritionData) ||
            "Nutrition unavailable. Start FastAPI and add USDA_API_KEY in backend/.env"
        );
      }
    } catch {
      setError("Could not reach the server. Is npm run dev running?");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-6 py-12 text-neutral-900 sm:px-10">
      <h1 className="mb-2 text-4xl font-light tracking-wide text-neutral-900 sm:text-5xl">
        AI Health Planner
      </h1>
      <p className="mb-10 text-sm text-neutral-500">以简驭繁 · 营养规划</p>

      <BackendStatusBanner />

      <div className="max-w-xl space-y-5">
        <label className="block text-xs uppercase tracking-widest text-neutral-500">
          Ingredients on hand
        </label>
        <textarea
          placeholder="e.g. eggs, spinach, rice, tofu..."
          className="h-40 w-full rounded-sm border border-neutral-300 bg-white/80 p-4 text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none disabled:opacity-60"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          disabled={isLoading}
        />

        <label className="block text-xs uppercase tracking-widest text-neutral-500">
          Health goal
        </label>
        <select
          className="w-full rounded-sm border border-neutral-300 bg-white/80 p-4 text-neutral-900 focus:border-neutral-500 focus:outline-none disabled:opacity-60"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          disabled={isLoading}
        >
          <option>Lose Weight</option>
          <option>Gain Muscle</option>
          <option>Maintain Health</option>
        </select>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full rounded-sm border border-neutral-900 bg-neutral-900 px-6 py-4 text-sm uppercase tracking-widest text-[#f7f5f0] transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Generating…" : "Generate Meal Plan"}
        </button>

        {error && (
          <p className="rounded-sm border border-red-300 bg-red-50/80 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}

        {nutritionWarning && !error && (
          <p className="rounded-sm border border-amber-300 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
            {nutritionWarning}
          </p>
        )}

        {nutrition && (
          <NutritionCards totals={nutrition.totals} source={nutrition.source} />
        )}

        {mealPlan && (
          <section className="rounded-sm border border-neutral-300 bg-white/80 p-6">
            <h2 className="mb-4 text-xs uppercase tracking-widest text-neutral-500">
              Your meal plan
            </h2>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-800">
              {mealPlan}
            </div>
          </section>
        )}

        <ExerciseSection />
        <GoalsSection />
      </div>
    </main>
  );
}
