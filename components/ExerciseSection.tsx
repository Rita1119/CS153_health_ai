"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  ActivityType,
  ExerciseHistoryResponse,
  ExerciseLogEntry,
  ExerciseSummaryResponse,
} from "@/lib/exercise-types";
import { formatApiError } from "@/lib/format-api-error";

const ACTIVITIES: { value: ActivityType; label: string }[] = [
  { value: "walking", label: "Walking" },
  { value: "jogging", label: "Jogging" },
  { value: "cycling", label: "Cycling" },
  { value: "gym", label: "Gym" },
];

const inputClass =
  "w-full rounded-sm border border-neutral-300 bg-white/80 p-4 text-neutral-900 focus:border-neutral-500 focus:outline-none disabled:opacity-60";

export function ExerciseSection() {
  const [activity, setActivity] = useState<ActivityType>("walking");
  const [durationMinutes, setDurationMinutes] = useState("30");
  const [weightKg, setWeightKg] = useState("70");
  const [history, setHistory] = useState<ExerciseLogEntry[]>([]);
  const [summary, setSummary] = useState<ExerciseSummaryResponse | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [historyRes, summaryRes] = await Promise.all([
        fetch("/api/exercise/history"),
        fetch("/api/exercise/summary"),
      ]);

      const historyData = await historyRes.json();
      const summaryData = await summaryRes.json();

      if (historyRes.ok) {
        setHistory((historyData as ExerciseHistoryResponse).entries);
      } else if (historyRes.status === 404) {
        setError(
          "Exercise API not found — restart FastAPI (old server may still be on port 8000)."
        );
      }

      if (summaryRes.ok) {
        setSummary(summaryData as ExerciseSummaryResponse);
      }
    } catch {
      setError("Cannot reach backend. Is FastAPI running on port 8000?");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleLog() {
    const duration = parseFloat(durationMinutes);
    const weight = parseFloat(weightKg);

    if (Number.isNaN(duration) || duration <= 0) {
      setError("Enter a valid duration in minutes.");
      return;
    }
    if (Number.isNaN(weight) || weight < 30 || weight > 300) {
      setError("Enter weight between 30 and 300 kg.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/exercise/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activity,
          duration_minutes: duration,
          weight_kg: weight,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(formatApiError(data));
        return;
      }

      await loadData();
      setDurationMinutes("30");
    } catch {
      setError("Cannot reach server. Is FastAPI running on port 8000?");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="space-y-5 border-t border-neutral-200 pt-10">
      <div>
        <h2 className="text-2xl font-light tracking-wide text-neutral-900">Exercise</h2>
        <p className="mt-1 text-sm text-neutral-500">手动记录 · 估算消耗</p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-sm border border-neutral-300 bg-white/80 p-4">
            <p className="text-xs uppercase tracking-widest text-neutral-500">Today burned</p>
            <p className="mt-2 text-2xl font-light">
              {Math.round(summary.today_calories_burned)}
              <span className="ml-1 text-sm text-neutral-500">kcal</span>
            </p>
          </div>
          <div className="rounded-sm border border-neutral-300 bg-white/80 p-4">
            <p className="text-xs uppercase tracking-widest text-neutral-500">Sessions today</p>
            <p className="mt-2 text-2xl font-light">{summary.today_session_count}</p>
          </div>
        </div>
      )}

      <label className="block text-xs uppercase tracking-widest text-neutral-500">Activity</label>
      <select
        className={inputClass}
        value={activity}
        onChange={(e) => setActivity(e.target.value as ActivityType)}
        disabled={isLoading}
      >
        {ACTIVITIES.map((a) => (
          <option key={a.value} value={a.value}>
            {a.label}
          </option>
        ))}
      </select>

      <label className="block text-xs uppercase tracking-widest text-neutral-500">
        Duration (minutes)
      </label>
      <input
        type="number"
        min={1}
        max={600}
        className={inputClass}
        value={durationMinutes}
        onChange={(e) => setDurationMinutes(e.target.value)}
        disabled={isLoading}
      />

      <label className="block text-xs uppercase tracking-widest text-neutral-500">
        Your weight (kg)
      </label>
      <input
        type="number"
        min={30}
        max={300}
        className={inputClass}
        value={weightKg}
        onChange={(e) => setWeightKg(e.target.value)}
        disabled={isLoading}
      />

      <button
        type="button"
        onClick={handleLog}
        disabled={isLoading}
        className="w-full rounded-sm border border-neutral-700 bg-neutral-800 px-6 py-4 text-sm uppercase tracking-widest text-[#f7f5f0] transition hover:bg-neutral-700 disabled:opacity-50"
      >
        {isLoading ? "Saving…" : "Log exercise"}
      </button>

      {error && (
        <p className="rounded-sm border border-red-300 bg-red-50/80 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {history.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-widest text-neutral-500">Recent logs</h3>
          {history.map((entry) => (
            <article
              key={entry.id}
              className="rounded-sm border border-neutral-300 bg-white/80 p-4 text-sm"
            >
              <p className="font-medium capitalize text-neutral-900">
                {entry.activity} · {entry.duration_minutes} min · {entry.calories_burned} kcal
              </p>
              <p className="mt-2 text-neutral-600">{entry.insight}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
