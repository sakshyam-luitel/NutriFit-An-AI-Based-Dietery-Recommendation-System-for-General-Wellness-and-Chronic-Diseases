import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';

export function CalorieComparisonChart({ userMetrics, nutritionTotals }) {
  if (!userMetrics?.tdee_kcal || !nutritionTotals) {
    return (
      <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Calorie Comparison</h3>
        <div className="h-64 flex items-center justify-center text-text-tertiary">
          Add meals to your cart to see calorie comparison
        </div>
      </div>
    );
  }

  // Get total calories from nutrition totals
  const totalCaloriesConsumed = nutritionTotals.calories || 0;

  const dailyRequirement = Math.round(userMetrics.tdee_kcal);
  const remaining = dailyRequirement - totalCaloriesConsumed;
  const percentage = Math.min((totalCaloriesConsumed / dailyRequirement) * 100, 150);

  // Determine status
  const getStatus = () => {
    if (totalCaloriesConsumed <= dailyRequirement) {
      return {
        label: 'Within Goal',
        color: '#10b981',
        icon: TrendingDown,
        message: `${Math.round(remaining)} kcal remaining`
      };
    } else if (totalCaloriesConsumed <= dailyRequirement * 1.1) {
      return {
        label: 'Slightly Over',
        color: '#f59e0b',
        icon: TrendingUp,
        message: `${Math.round(totalCaloriesConsumed - dailyRequirement)} kcal over goal`
      };
    } else {
      return {
        label: 'Exceeds Goal',
        color: '#ef4444',
        icon: TrendingUp,
        message: `${Math.round(totalCaloriesConsumed - dailyRequirement)} kcal over goal`
      };
    }
  };

  const status = getStatus();
  const StatusIcon = status.icon;

  const chartData = [
    {
      name: 'Selected',
      value: totalCaloriesConsumed,
      fill: '#3b82f6',
    },
    {
      name: 'Daily Goal',
      value: dailyRequirement,
      fill: '#10b981',
    },
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-background-tertiary border border-border-primary rounded-lg p-3 shadow-lg">
          <p className="text-text-primary font-medium">{item.name}</p>
          <p className="text-text-secondary text-sm">
            {Math.round(item.value)} kcal
          </p>
          {item.name === 'Selected' && (
            <p className="text-text-tertiary text-xs mt-1">
              {percentage.toFixed(0)}% of daily goal
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-text-primary mb-2">Calorie Comparison</h3>
        <p className="text-text-secondary text-sm">
          Your consumption vs daily requirement based on your health metrics
        </p>
      </div>

      {/* Chart */}
      <div className="h-64 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
            <XAxis
              dataKey="name"
              tick={{ fill: '#a0a0a0', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#a0a0a0', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              label={{ value: 'kcal', angle: -90, position: 'insideLeft', offset: 10, fill: '#a0a0a0' }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
            <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={80}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Status Card */}
      <div className="p-4 rounded-lg border border-border-secondary" style={{ backgroundColor: `${status.color}20` }}>
        <div className="flex items-start gap-3">
          <StatusIcon className="w-5 h-5 mt-0.5" style={{ color: status.color }} />
          <div className="flex-1">
            <p className="font-semibold text-text-primary">{status.label}</p>
            <p className="text-sm text-text-secondary mt-1">{status.message}</p>
            <div className="mt-3 bg-background-tertiary rounded-full overflow-hidden h-2">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${Math.min(percentage, 100)}%`,
                  backgroundColor: status.color,
                }}
              />
            </div>
            <div className="flex justify-between items-center mt-2 text-xs text-text-secondary">
              <span>{Math.round(totalCaloriesConsumed)} / {dailyRequirement} kcal</span>
              <span>{percentage.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Info Box */}
      {totalCaloriesConsumed > dailyRequirement && (
        <div className="mt-4 p-3 bg-status-warning/10 border border-status-warning/30 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-status-warning mt-0.5 flex-shrink-0" />
          <p className="text-sm text-text-secondary">
            You've selected {Math.round(totalCaloriesConsumed - dailyRequirement)} more calories than your daily goal. Consider adjusting portion sizes.
          </p>
        </div>
      )}
    </div>
  );
}
