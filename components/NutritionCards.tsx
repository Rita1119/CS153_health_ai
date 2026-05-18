import type { NutritionTotals } from "@/lib/nutrition-types";

type MacroCardProps = {
  label: string;
  value: number;
  unit: string;
};

function MacroCard({ label, value, unit }: MacroCardProps) {
  return (
    <div className="rounded-sm border border-neutral-300 bg-white/80 p-4">
      <p className="text-xs uppercase tracking-widest text-neutral-500">{label}</p>
      <p className="mt-2 text-2xl font-light text-neutral-900">
        {Math.round(value)}
        <span className="ml-1 text-sm text-neutral-500">{unit}</span>
      </p>
    </div>
  );
}

type NutritionCardsProps = {
  totals: NutritionTotals;
  source?: string;
};

export function NutritionCards({ totals, source }: NutritionCardsProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-xs uppercase tracking-widest text-neutral-500">
          Nutrition (per 100g each ingredient, summed)
        </h2>
        {source && <span className="text-xs text-neutral-400">{source}</span>}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MacroCard label="Calories" value={totals.calories} unit="kcal" />
        <MacroCard label="Protein" value={totals.protein_g} unit="g" />
        <MacroCard label="Carbs" value={totals.carbs_g} unit="g" />
        <MacroCard label="Fat" value={totals.fat_g} unit="g" />
      </div>
    </section>
  );
}
