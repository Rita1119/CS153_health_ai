export type ActivityType = "walking" | "jogging" | "cycling" | "gym";

export type ExerciseLogEntry = {
  id: string;
  activity: ActivityType;
  duration_minutes: number;
  weight_kg: number;
  calories_burned: number;
  logged_at: string;
  insight: string;
};

export type ExerciseHistoryResponse = {
  entries: ExerciseLogEntry[];
  total_count: number;
};

export type ExerciseSummaryResponse = {
  today_calories_burned: number;
  today_session_count: number;
  all_time_calories_burned: number;
};
