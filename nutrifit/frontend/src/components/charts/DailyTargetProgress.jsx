import { CheckCircle, AlertCircle, Target } from 'lucide-react';

export function DailyTargetProgress({ totals, targets }) {
  if (!totals || !targets) return null;

  // Calculate how many nutrients are within healthy ranges
  const nutrients = ['calories', 'protein', 'carbs', 'fat', 'fiber'];
  
  const withinTarget = nutrients.filter(key => {
    const value = totals[key] || 0;
    const target = targets[key];
    if (!target) return false;
    
    // Within 20% of target is considered "on track"
    const percentage = (value / target) * 100;
    return percentage >= 80 && percentage <= 120;
  });

  const overTarget = nutrients.filter(key => {
    const value = totals[key] || 0;
    const target = targets[key];
    if (!target) return false;
    return (value / target) * 100 > 120;
  });

  const underTarget = nutrients.filter(key => {
    const value = totals[key] || 0;
    const target = targets[key];
    if (!target) return false;
    return (value / target) * 100 < 80;
  });

  const caloriePercentage = targets.calories 
    ? Math.round((totals.calories || 0) / targets.calories * 100) 
    : 0;

  return (
    <div className="space-y-3">
      {/* Main Calorie Progress */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 mb-2">
          <Target className="w-5 h-5 text-primary" />
          <span className="text-text-secondary text-sm">Daily Calorie Goal</span>
        </div>
        <div className="text-3xl font-bold text-text-primary">
          {caloriePercentage}%
        </div>
        <p className="text-text-tertiary text-sm">
          {(totals.calories || 0).toFixed(0)} of {targets.calories} kcal
        </p>
      </div>

      {/* Status Messages */}
      <div className="space-y-2">
        {withinTarget.length > 0 && (
          <div className="flex items-start gap-2 p-2 bg-green-500/10 rounded-lg">
            <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
            <p className="text-green-500 text-sm">
              {withinTarget.length} nutrient{withinTarget.length > 1 ? 's' : ''} on track
            </p>
          </div>
        )}
        
        {overTarget.length > 0 && (
          <div className="flex items-start gap-2 p-2 bg-orange-500/10 rounded-lg">
            <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5" />
            <p className="text-orange-500 text-sm">
              {overTarget.join(', ')} over target
            </p>
          </div>
        )}

        {underTarget.length >= 3 && (
          <div className="flex items-start gap-2 p-2 bg-blue-500/10 rounded-lg">
            <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5" />
            <p className="text-blue-500 text-sm">
              Add more recipes to meet your daily targets
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
