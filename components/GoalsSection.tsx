"use client";

import { useCallback, useEffect, useState } from "react";
import type { GoalPlan } from "@/lib/goal-types";
import { formatApiError } from "@/lib/format-api-error";

const inputClass =
  "w-full rounded-sm border border-neutral-300 bg-white/80 p-4 text-neutral-900 focus:border-neutral-500 focus:outline-none disabled:opacity-60";

export function GoalsSection() {
  const [currentWeight, setCurrentWeight] = useState("75");
  const [targetWeight, setTargetWeight] = useState("70");
  const [timelineDays, setTimelineDays] = useState("60");
  const [plan, setPlan] = useState<GoalPlan | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const loadGoal = useCallback(async () => {
    try {
      const res = await fetch("/api/goals/current");
      const data = await res.json();
      if (res.ok) {
        setPlan(data as GoalPlan);
        setCurrentWeight(String(data.current_weight_kg));
        setTargetWeight(String(data.target_weight_kg));
        setTimelineDays(String(data.timeline_days));
      } else if (res.status !== 404) {
        setError(formatApiError(data));
      }
    } catch {
      /* backend offline — banner will explain */
    }
  }, []);

  useEffect(() => {
    loadGoal();
  }, [loadGoal]);

  async function handleSave() {
    const current = parseFloat(currentWeight);
    const target = parseFloat(targetWeight);
    const days = parseInt(timelineDays, 10);

    if ([current, target].some((n) => Number.isNaN(n) || n < 30 || n > 300)) {
      setError("Enter weights between 30 and 300 kg.");
      return;
    }
    if (Number.isNaN(days) || days < 7 || days > 730) {
      setError("Timeline must be between 7 and 730 days.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/goals/set", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_weight_kg: current,
          target_weight_kg: target,
          timeline_days: days,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(formatApiError(data));
        return;
      }
      setPlan(data as GoalPlan);
    } catch {
      setError("Cannot reach server. Is FastAPI running?");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="space-y-5 border-t border-neutral-200 pt-10">
      <div>
        <h2 className="text-2xl font-light tracking-wide text-neutral-900">Goals</h2>
        <p className="mt-1 text-sm text-neutral-500">体重目标 · 科学估算</p>
      </div>

      <label className="block text-xs uppercase tracking-widest text-neutral-500">
        Current weight (kg)
      </label>
      <input
        type="number"
        className={inputClass}
        value={currentWeight}
        onChange={(e) => setCurrentWeight(e.target.value)}
        disabled={isLoading}
      />

      <label className="block text-xs uppercase tracking-widest text-neutral-500">
        Target weight (kg)
      </label>
      <input
        type="number"
        className={inputClass}
        value={targetWeight}
        onChange={(e) => setTargetWeight(e.target.value)}
        disabled={isLoading}
      />

      <label className="block text-xs uppercase tracking-widest text-neutral-500">
        Timeline (days)
      </label>
      <input
        type="number"
        min={7}
        max={730}
        className={inputClass}
        value={timelineDays}
        onChange={(e) => setTimelineDays(e.target.value)}
        disabled={isLoading}
      />

      <button
        type="button"
        onClick={handleSave}
        disabled={isLoading}
        className="w-full rounded-sm border border-neutral-700 bg-neutral-800 px-6 py-4 text-sm uppercase tracking-widest text-[#f7f5f0] transition hover:bg-neutral-700 disabled:opacity-50"
      >
        {isLoading ? "Calculating…" : "Save goal"}
      </button>

      {error && (
        <p className="rounded-sm border border-red-300 bg-red-50/80 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {plan && (
        <div className="space-y-4 rounded-sm border border-neutral-300 bg-white/80 p-6 text-sm">
          <p className="text-xs uppercase tracking-widest text-neutral-500">Your plan</p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-neutral-500">Direction</p>
              <p className="text-lg font-light capitalize">{plan.direction}</p>
            </div>
            <div>
              <p className="text-neutral-500">Change</p>
              <p className="text-lg font-light">{plan.kg_to_change} kg</p>
            </div>
            {plan.daily_deficit > 0 && (
              <div>
                <p className="text-neutral-500">Daily deficit</p>
                <p className="text-lg font-light">{Math.round(plan.daily_deficit)} kcal</p>
              </div>
            )}
            {plan.daily_surplus > 0 && (
              <div>
                <p className="text-neutral-500">Daily surplus</p>
                <p className="text-lg font-light">{Math.round(plan.daily_surplus)} kcal</p>
              </div>
            )}
            <div>
              <p className="text-neutral-500">Pace</p>
              <p className="text-lg font-light">{plan.weekly_kg_change} kg/week</p>
            </div>
            <div>
              <p className="text-neutral-500">Target date</p>
              <p className="text-lg font-light">{plan.projected_end_date}</p>
            </div>
          </div>

          <ul className="space-y-2 text-neutral-700">
            {plan.insights.map((line) => (
              <li key={line}>· {line}</li>
            ))}
          </ul>

          {plan.exercise_note && (
            <p className="border-t border-neutral-200 pt-3 text-neutral-600">{plan.exercise_note}</p>
          )}
        </div>
      )}
    </section>
  );
}
