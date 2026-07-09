import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export function NutritionBarChart({ data }) {
  if (!data || !Array.isArray(data) || data.length === 0) {
    return <div className="h-64 flex items-center justify-center text-text-tertiary">No nutrition data</div>;
  }

  const chartData = data.map(item => ({
    ...item,
    value: item.value ?? 0,
    percentage: item.max > 0 ? Math.min(((item.value ?? 0) / item.max) * 100, 100) : 0,
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-background-tertiary border border-border-primary rounded-lg p-3 shadow-lg">
          <p className="text-text-primary font-medium">{item.name}</p>
          <p className="text-text-secondary text-sm">
            {(item.value ?? 0).toFixed(1)} {item.unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 0, right: 20, left: 60, bottom: 0 }}
        >
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: '#a0a0a0', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={false} />
          <Bar
            dataKey="percentage"
            radius={[0, 4, 4, 0]}
            barSize={20}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
