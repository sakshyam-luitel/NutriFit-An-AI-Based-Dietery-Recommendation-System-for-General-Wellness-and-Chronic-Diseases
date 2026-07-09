import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const NUTRIENT_COLORS = {
  calories: '#3b82f6',
  protein_g: '#10b981',
  carbohydrates_g: '#f59e0b',
  fat_g: '#ef4444',
  saturated_fat_g: '#fd7e14',
  fiber_g: '#8b5cf6',
  sugar_g: '#ec4899',
  sodium_mg: '#06b6d4',
};

const NUTRIENT_LABELS = {
  calories: 'Calories',
  protein_g: 'Protein',
  carbohydrates_g: 'Carbs',
  fat_g: 'Fat',
  saturated_fat_g: 'Saturated Fat',
  fiber_g: 'Fiber',
  sugar_g: 'Sugar',
  sodium_mg: 'Sodium',
};

const NUTRIENT_UNITS = {
  calories: 'kcal',
  protein_g: 'g',
  carbohydrates_g: 'g',
  fat_g: 'g',
  saturated_fat_g: 'g',
  fiber_g: 'g',
  sugar_g: 'g',
  sodium_mg: 'mg',
};

export function NutrientPieChart({ nutritionTotals }) {
  if (!nutritionTotals) {
    return (
      <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Nutrient Breakdown</h3>
        <div className="h-64 flex items-center justify-center text-text-tertiary">
          Add meals to your cart to see nutrient breakdown
        </div>
      </div>
    );
  }

  // Use nutrition totals directly from API response
  const totals = nutritionTotals;

  // Prepare data for pie chart - filter out zero values for better visualization
  const chartData = Object.entries(totals)
    .filter(([, value]) => value > 0)
    .map(([key, value]) => ({
      name: NUTRIENT_LABELS[key],
      value: Math.round(value * 10) / 10,
      unit: NUTRIENT_UNITS[key],
      fullKey: key,
    }))
    .sort((a, b) => b.value - a.value);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const totalValue = chartData.reduce((sum, d) => sum + d.value, 0);
      const percentage = ((item.value / totalValue) * 100).toFixed(1);

      return (
        <div className="bg-background-tertiary border border-border-primary rounded-lg p-3 shadow-lg max-w-xs">
          <p className="text-text-primary font-semibold text-sm">{item.name}</p>
          <p className="text-text-secondary text-sm font-medium">
            {item.value.toFixed(1)} {item.unit}
          </p>
          <p className="text-text-tertiary text-xs mt-1">
            {percentage}% of total nutrients
          </p>
        </div>
      );
    }
    return null;
  };

  if (chartData.length === 0) {
    return (
      <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Nutrient Breakdown</h3>
        <div className="h-64 flex items-center justify-center text-text-tertiary">
          No nutrient data available
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-text-primary mb-2">Nutrient Breakdown</h3>
        <p className="text-text-secondary text-sm">
          Total nutrients from your selected meals
        </p>
      </div>

      {/* Pie Chart */}
      <div className="h-64 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={85}
              paddingAngle={1}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={NUTRIENT_COLORS[entry.fullKey] || '#999'} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend with values */}
      <div className="mt-6 space-y-2">
        <p className="text-sm font-semibold text-text-primary mb-3">Total Nutrients:</p>
        <div className="grid grid-cols-2 gap-3">
          {chartData.map(item => (
            <div
              key={item.fullKey}
              className="p-3 rounded-lg bg-background-secondary border border-border-secondary hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: NUTRIENT_COLORS[item.fullKey] }}
                />
                <p className="text-sm text-text-secondary font-medium">{item.name}</p>
              </div>
              <p className="text-base font-bold text-text-primary ml-5">
                {item.value.toFixed(1)} {item.unit}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
