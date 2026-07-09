import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const COLORS = {
  protein: '#10b981',
  carbs: '#f59e0b',
  fat: '#ef4444',
};

export function MacroBreakdown({ protein, carbs, fat }) {
  // Calculate calories from macros (protein: 4cal/g, carbs: 4cal/g, fat: 9cal/g)
  const proteinCals = (protein || 0) * 4;
  const carbsCals = (carbs || 0) * 4;
  const fatCals = (fat || 0) * 9;
  const totalCals = proteinCals + carbsCals + fatCals;

  const data = [
    { name: 'Protein', value: proteinCals, grams: protein || 0, color: COLORS.protein },
    { name: 'Carbs', value: carbsCals, grams: carbs || 0, color: COLORS.carbs },
    { name: 'Fat', value: fatCals, grams: fat || 0, color: COLORS.fat },
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const percentage = totalCals > 0 ? ((item.value / totalCals) * 100).toFixed(1) : 0;
      return (
        <div className="bg-background-tertiary border border-border-primary rounded-lg p-3 shadow-lg">
          <p className="text-text-primary font-medium">{item.name}</p>
          <p className="text-text-secondary text-sm">{item.grams.toFixed(1)}g</p>
          <p className="text-text-secondary text-sm">{item.value.toFixed(0)} kcal ({percentage}%)</p>
        </div>
      );
    }
    return null;
  };

  const renderLegend = () => (
    <div className="flex justify-center gap-6 mt-4">
      {data.map((entry) => {
        const percentage = totalCals > 0 ? ((entry.value / totalCals) * 100).toFixed(0) : 0;
        return (
          <div key={entry.name} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <div className="text-sm">
              <span className="text-text-secondary">{entry.name}</span>
              <span className="text-text-primary font-medium ml-1">{percentage}%</span>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (totalCals === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-text-tertiary">
        No macro data available
      </div>
    );
  }

  return (
    <div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={70}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {renderLegend()}
      
      {/* Center total */}
      <div className="text-center mt-2">
        <p className="text-text-tertiary text-xs">Total from macros</p>
        <p className="text-text-primary font-semibold">{totalCals.toFixed(0)} kcal</p>
      </div>
    </div>
  );
}
