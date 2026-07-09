import { Activity, Flame, Dumbbell, Wheat, Droplet, Cookie, Wind } from 'lucide-react';
import { DailyTargetProgress } from '../charts/DailyTargetProgress';

// Default daily targets (fallback if TDEE not available)
const DEFAULT_TARGETS = {
  calories: 2000,
  protein: 50,
  carbs: 250,
  fat: 65,
  fiber: 25,
  sugar: 50,
  sodium: 2300,
};

// Calculate dynamic targets based on TDEE
const calculateDynamicTargets = (userMetrics) => {
  if (!userMetrics?.tdee_kcal) {
    return DEFAULT_TARGETS;
  }

  const tdee = userMetrics.tdee_kcal;
  return {
    calories: Math.round(tdee),
    protein: Math.round(tdee * 0.1 / 4), // 10% from protein
    carbs: Math.round(tdee * 0.5 / 4),   // 50% from carbs
    fat: Math.round(tdee * 0.3 / 9),     // 30% from fat
    fiber: 25,                           // 25g daily recommendation
    sugar: 50,                           // 50g daily limit
    sodium: 2300,                        // 2300mg daily limit
  };
};

export function NutritionTotal({ totals, userMetrics, targets = null }) {
  // Use dynamic targets if userMetrics provided, otherwise use provided targets or defaults
  const finalTargets = targets || calculateDynamicTargets(userMetrics) || DEFAULT_TARGETS;
  if (!totals) {
    return null;
  }

  const nutrients = [
    { key: 'calories', label: 'Calories', icon: Flame, unit: 'kcal', color: '#3b82f6' },
    { key: 'protein_g', label: 'Protein', icon: Dumbbell, unit: 'g', color: '#10b981' },
    { key: 'carbohydrates_g', label: 'Carbs', icon: Wheat, unit: 'g', color: '#f59e0b' },
    { key: 'fat_g', label: 'Fat', icon: Droplet, unit: 'g', color: '#ef4444' },
    { key: 'fiber_g', label: 'Fiber', icon: Wind, unit: 'g', color: '#8b5cf6' },
    { key: 'sugar_g', label: 'Sugar', icon: Cookie, unit: 'g', color: '#ec4899' },
  ];

  return (
    <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
      <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
        <Activity className="w-5 h-5 text-primary" />
        Daily Nutrition Totals
      </h3>

      {userMetrics?.tdee_kcal && (
        <div className="mb-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
          <p className="text-sm text-text-primary">
            <span className="font-medium">Daily Goal:</span> {Math.round(userMetrics.tdee_kcal)} kcal/day based on your metrics
          </p>
        </div>
      )}

      <div className="space-y-4">
        {nutrients.map(({ key, label, icon: Icon, unit, color }) => {
          const value = totals[key] || 0;
          const target = finalTargets[key];
          const percentage = target ? Math.min((value / target) * 100, 150) : 0;
          const isOverTarget = percentage > 100;

          return (
            <div key={key}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2 text-text-secondary">
                  <Icon className="w-4 h-4" style={{ color }} />
                  <span className="text-sm">{label}</span>
                </div>
                <span className={`text-sm font-medium ${isOverTarget ? 'text-score-low' : 'text-text-primary'}`}>
                  {value.toFixed(0)} / {target} {unit}
                </span>
              </div>
              <div className="h-2 bg-background-tertiary rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(percentage, 100)}%`,
                    backgroundColor: isOverTarget ? '#f97316' : color,
                  }}
                />
              </div>
              {isOverTarget && (
                <p className="text-xs text-score-low mt-1">
                  {Math.round(percentage - 100)}% over daily target
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Overall Progress */}
      <div className="mt-6 pt-4 border-t border-border-primary">
        <DailyTargetProgress totals={totals} targets={finalTargets} />
      </div>
    </div>
  );
}
