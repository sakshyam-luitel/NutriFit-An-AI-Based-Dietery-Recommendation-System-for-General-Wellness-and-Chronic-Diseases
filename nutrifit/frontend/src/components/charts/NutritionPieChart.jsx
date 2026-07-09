import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export function NutritionPieChart({ data, title }) {
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-background-tertiary border border-border-primary rounded-lg p-3 shadow-lg">
          <p className="text-text-primary font-medium">{item.name}</p>
          <p className="text-text-secondary text-sm">
            {item.value.toFixed(1)} {item.unit || ''}
          </p>
          {item.percentage && (
            <p className="text-text-tertiary text-xs">{item.percentage.toFixed(1)}%</p>
          )}
        </div>
      );
    }
    return null;
  };

  const total = data.reduce((sum, item) => sum + item.value, 0);
  const dataWithPercentage = data.map(item => ({
    ...item,
    percentage: total > 0 ? (item.value / total) * 100 : 0,
  }));

  return (
    <div>
      {title && (
        <h4 className="text-text-primary font-medium text-center mb-2">{title}</h4>
      )}
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={dataWithPercentage}
              cx="50%"
              cy="50%"
              innerRadius={35}
              outerRadius={65}
              paddingAngle={2}
              dataKey="value"
            >
              {dataWithPercentage.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      
      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mt-2">
        {dataWithPercentage.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-text-secondary text-sm">
              {entry.name}
              <span className="text-text-primary font-medium ml-1">
                {entry.percentage.toFixed(0)}%
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
