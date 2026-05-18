export type GoalPlan = {
  current_weight_kg: number;
  target_weight_kg: number;
  timeline_days: number;
  direction: "lose" | "gain" | "maintain" | string;
  kg_to_change: number;
  total_kcal_change: number;
  daily_kcal_adjustment: number;
  daily_deficit: number;
  daily_surplus: number;
  weekly_kg_change: number;
  projected_end_date: string;
  insights: string[];
  today_exercise_calories: number | null;
  exercise_note: string | null;
  updated_at: string | null;
};
