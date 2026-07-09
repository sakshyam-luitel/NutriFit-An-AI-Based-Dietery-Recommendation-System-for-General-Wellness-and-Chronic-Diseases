/**
 * Nutritional Comparison Chart
 * Compares user's nutritional constraints (based on diseases) with selected meals
 * Uses 25% (breakfast), 50% (lunch), 25% (dinner) logic
 */

import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle, Info, TrendingUp, TrendingDown } from 'lucide-react';

// Default fallback if API doesn't provide meal_allocation
const DEFAULT_MEAL_ALLOCATION = {
  breakfast: 0.25,
  lunch: 0.50,
  dinner: 0.25
};

export function NutritionalComparisonChart({
  userMetrics,
  diseaseInfluences,
  cartItems
}) {
  // Use dynamic meal allocation from API (adaptive) or fallback to default
  const MEAL_ALLOCATION = userMetrics?.meal_allocation || DEFAULT_MEAL_ALLOCATION;
  // Calculate target nutrition based on TDEE and disease influences
  const targetNutrition = useMemo(() => {
    if (!userMetrics?.tdee_kcal) return null;

    const tdee = userMetrics.tdee_kcal;

    // Base daily targets (without diseases)
    const baseTargets = {
      calories: tdee,
      protein_g: 50,
      carbohydrates_g: 300,
      fat_g: 65,
      saturated_fat_g: 20,
      fiber_g: 25,
      sugar_g: 50,
      sodium_mg: 2300
    };

    // Adjust targets based on disease influences
    if (!diseaseInfluences || diseaseInfluences.length === 0) {
      return baseTargets;
    }

    const adjustedTargets = { ...baseTargets };

    // Average disease influences
    const avgInfluences = {
      calories: 0, fat: 0, saturated_fat: 0, sodium: 0,
      carbohydrates: 0, fiber: 0, sugar: 0, protein: 0
    };

    diseaseInfluences.forEach(disease => {
      avgInfluences.calories += disease.calories_influence || 0;
      avgInfluences.fat += disease.fat_influence || 0;
      avgInfluences.saturated_fat += disease.sat_fat_influence || 0;
      avgInfluences.sodium += disease.sodium_influence || 0;
      avgInfluences.carbohydrates += disease.carbs_influence || 0;
      avgInfluences.fiber += disease.fiber_influence || 0;
      avgInfluences.sugar += disease.sugar_influence || 0;
      avgInfluences.protein += disease.protein_influence || 0;
    });

    const count = diseaseInfluences.length;
    Object.keys(avgInfluences).forEach(key => {
      avgInfluences[key] /= count;
    });

    // Apply influences to targets
    // Negative influence = should reduce, Positive influence = should increase
    adjustedTargets.calories = Math.round(tdee * (1 + avgInfluences.calories * 0.3));
    adjustedTargets.fat_g = Math.round(baseTargets.fat_g * (1 + avgInfluences.fat * 0.3));
    adjustedTargets.saturated_fat_g = Math.round(baseTargets.saturated_fat_g * (1 + avgInfluences.saturated_fat * 0.3));
    adjustedTargets.sodium_mg = Math.round(baseTargets.sodium_mg * (1 + avgInfluences.sodium * 0.3));
    adjustedTargets.carbohydrates_g = Math.round(baseTargets.carbohydrates_g * (1 + avgInfluences.carbohydrates * 0.3));
    adjustedTargets.fiber_g = Math.round(baseTargets.fiber_g * (1 + avgInfluences.fiber * 0.5));
    adjustedTargets.sugar_g = Math.round(baseTargets.sugar_g * (1 + avgInfluences.sugar * 0.3));
    adjustedTargets.protein_g = Math.round(baseTargets.protein_g * (1 + avgInfluences.protein * 0.3));

    return adjustedTargets;
  }, [userMetrics, diseaseInfluences]);

  // Calculate actual nutrition from cart items (breakfast, lunch, dinner)
  const actualNutrition = useMemo(() => {
    if (!cartItems || cartItems.length === 0) return null;

    const totals = {
      breakfast: { calories: 0, protein_g: 0, carbohydrates_g: 0, fat_g: 0, saturated_fat_g: 0, fiber_g: 0, sugar_g: 0, sodium_mg: 0 },
      lunch: { calories: 0, protein_g: 0, carbohydrates_g: 0, fat_g: 0, saturated_fat_g: 0, fiber_g: 0, sugar_g: 0, sodium_mg: 0 },
      dinner: { calories: 0, protein_g: 0, carbohydrates_g: 0, fat_g: 0, saturated_fat_g: 0, fiber_g: 0, sugar_g: 0, sodium_mg: 0 },
      total: { calories: 0, protein_g: 0, carbohydrates_g: 0, fat_g: 0, saturated_fat_g: 0, fiber_g: 0, sugar_g: 0, sodium_mg: 0 }
    };

    cartItems.forEach(item => {
      const mealType = item.recipe?.meal_type || 'lunch';
      const nutrition = item.recipe?.nutrition || {};
      const qty = item.quantity || 1;

      Object.keys(totals.total).forEach(key => {
        const value = (nutrition[key] || 0) * qty;
        totals[mealType][key] += value;
        totals.total[key] += value;
      });
    });

    return totals;
  }, [cartItems]);

  // Calculate meal-specific targets using allocation percentages
  const mealTargets = useMemo(() => {
    if (!targetNutrition) return null;

    return {
      breakfast: Object.fromEntries(
        Object.entries(targetNutrition).map(([key, value]) => [key, Math.round(value * MEAL_ALLOCATION.breakfast)])
      ),
      lunch: Object.fromEntries(
        Object.entries(targetNutrition).map(([key, value]) => [key, Math.round(value * MEAL_ALLOCATION.lunch)])
      ),
      dinner: Object.fromEntries(
        Object.entries(targetNutrition).map(([key, value]) => [key, Math.round(value * MEAL_ALLOCATION.dinner)])
      ),
      total: targetNutrition
    };
  }, [targetNutrition]);

  // Get status (within range, over, under)
  const getStatus = (actual, target, nutrient) => {
    if (!actual || !target) return 'unknown';

    // For nutrients that should be limited (negative influences)
    const limitNutrients = ['saturated_fat_g', 'sugar_g', 'sodium_mg'];
    const tolerance = 0.15; // 15% tolerance

    const ratio = actual / target;

    if (limitNutrients.includes(nutrient)) {
      // For limited nutrients, being under is good
      if (ratio <= 1 + tolerance) return 'good';
      return 'over';
    } else {
      // For other nutrients, being close is good
      if (ratio >= 1 - tolerance && ratio <= 1 + tolerance) return 'good';
      if (ratio < 1 - tolerance) return 'under';
      return 'over';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'good':
        return <CheckCircle className="w-4 h-4 text-status-success" />;
      case 'over':
        return <TrendingUp className="w-4 h-4 text-status-error" />;
      case 'under':
        return <TrendingDown className="w-4 h-4 text-status-warning" />;
      default:
        return <Info className="w-4 h-4 text-text-tertiary" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'good':
        return 'text-status-success';
      case 'over':
        return 'text-status-error';
      case 'under':
        return 'text-status-warning';
      default:
        return 'text-text-tertiary';
    }
  };

  if (!targetNutrition || !actualNutrition || !mealTargets) {
    return (
      <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-2">Nutritional Analysis</h3>
        <p className="text-text-secondary">
          Add meals to your cart to see nutritional comparison
        </p>
      </div>
    );
  }

  const nutrients = [
    { key: 'calories', label: 'Calories', unit: 'kcal' },
    { key: 'protein_g', label: 'Protein', unit: 'g' },
    { key: 'carbohydrates_g', label: 'Carbohydrates', unit: 'g' },
    { key: 'fat_g', label: 'Fat', unit: 'g' },
    { key: 'saturated_fat_g', label: 'Saturated Fat', unit: 'g' },
    { key: 'fiber_g', label: 'Fiber', unit: 'g' },
    { key: 'sugar_g', label: 'Sugar', unit: 'g' },
    { key: 'sodium_mg', label: 'Sodium', unit: 'mg' }
  ];

  return (
    <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
      <h3 className="text-xl font-semibold text-text-primary mb-4">
        Nutritional Analysis
      </h3>

      {/* Disease Info */}
      {diseaseInfluences && diseaseInfluences.length > 0 && (
        <div className="mb-6 p-4 bg-background-secondary rounded-lg border border-border-secondary">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <p className="font-medium text-text-primary">Health Conditions Considered:</p>
              <p className="text-sm text-text-secondary mt-1">
                {diseaseInfluences.map(d => d.name).join(', ')}
              </p>
              <p className="text-xs text-text-tertiary mt-2">
                Your nutritional targets have been adjusted based on your health conditions.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Meal Allocation Info */}
      <div className="mb-6 p-4 bg-background-secondary rounded-lg border border-border-secondary">
        <p className="text-sm text-text-secondary">
          <strong>Meal Distribution:</strong> Breakfast ({Math.round(MEAL_ALLOCATION.breakfast * 100)}%),
          Lunch ({Math.round(MEAL_ALLOCATION.lunch * 100)}%),
          Dinner ({Math.round(MEAL_ALLOCATION.dinner * 100)}%)
        </p>
        {userMetrics?.meal_allocation && (
          <p className="text-xs text-text-tertiary mt-1">
            Personalized allocation based on your health conditions
          </p>
        )}
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-secondary">
              <th className="text-left py-3 px-2 text-text-secondary font-medium">Nutrient</th>
              <th className="text-right py-3 px-2 text-text-secondary font-medium">Target (Daily)</th>
              <th className="text-right py-3 px-2 text-text-secondary font-medium">Actual (Daily)</th>
              <th className="text-center py-3 px-2 text-text-secondary font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {nutrients.map(({ key, label, unit }) => {
              const target = mealTargets.total[key];
              const actual = Math.round(actualNutrition.total[key]);
              const status = getStatus(actual, target, key);
              const percentage = target > 0 ? Math.round((actual / target) * 100) : 0;

              return (
                <tr key={key} className="border-b border-border-secondary/50">
                  <td className="py-3 px-2 text-text-primary font-medium">{label}</td>
                  <td className="text-right py-3 px-2 text-text-secondary">
                    {target} {unit}
                  </td>
                  <td className={`text-right py-3 px-2 font-semibold ${getStatusColor(status)}`}>
                    {actual} {unit}
                    <span className="text-xs ml-2">({percentage}%)</span>
                  </td>
                  <td className="text-center py-3 px-2">
                    {getStatusIcon(status)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Meal Breakdown */}
      <div className="mt-6">
        <h4 className="text-lg font-semibold text-text-primary mb-4">Meal Breakdown</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['breakfast', 'lunch', 'dinner'].map(mealType => (
            <div key={mealType} className="p-4 bg-background-secondary rounded-lg border border-border-secondary">
              <h5 className="font-semibold text-text-primary capitalize mb-3">
                {mealType} ({MEAL_ALLOCATION[mealType] * 100}%)
              </h5>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Calories:</span>
                  <span className="text-text-primary font-medium">
                    {Math.round(actualNutrition[mealType].calories)} / {mealTargets[mealType].calories}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Protein:</span>
                  <span className="text-text-primary font-medium">
                    {Math.round(actualNutrition[mealType].protein_g)}g / {mealTargets[mealType].protein_g}g
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Carbs:</span>
                  <span className="text-text-primary font-medium">
                    {Math.round(actualNutrition[mealType].carbohydrates_g)}g / {mealTargets[mealType].carbohydrates_g}g
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Fat:</span>
                  <span className="text-text-primary font-medium">
                    {Math.round(actualNutrition[mealType].fat_g)}g / {mealTargets[mealType].fat_g}g
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 p-4 bg-background-secondary rounded-lg border border-border-secondary">
        <p className="text-sm font-medium text-text-primary mb-2">Status Legend:</p>
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-status-success" />
            <span className="text-text-secondary">Within healthy range</span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-status-error" />
            <span className="text-text-secondary">Exceeds recommendation</span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-status-warning" />
            <span className="text-text-secondary">Below recommendation</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NutritionalComparisonChart;
