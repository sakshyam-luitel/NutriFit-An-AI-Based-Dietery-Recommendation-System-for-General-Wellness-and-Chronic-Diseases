import { Activity, Flame, Scale, Target } from 'lucide-react';

const getBmiCategory = (bmi) => {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-score-moderate' };
  if (bmi < 25) return { label: 'Normal', color: 'text-score-excellent' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-score-low' };
  return { label: 'Obese', color: 'text-score-poor' };
};

export function UserMetrics({ metrics, className = '' }) {
  if (!metrics) return null;

  const bmiCategory = getBmiCategory(metrics.bmi);

  const metricCards = [
    {
      icon: Scale,
      label: 'BMI',
      value: metrics.bmi?.toFixed(1) || 'N/A',
      unit: 'kg/m²',
      subtitle: bmiCategory.label,
      subtitleColor: bmiCategory.color,
    },
    {
      icon: Flame,
      label: 'BMR',
      value: Math.round(metrics.bmr_kcal || metrics.bmr || 0),
      unit: 'kcal/day',
      subtitle: 'Basal Metabolic Rate',
      subtitleColor: 'text-text-tertiary',
    },
    {
      icon: Target,
      label: 'TDEE',
      value: Math.round(metrics.tdee_kcal || metrics.tdee || 0),
      unit: 'kcal/day',
      subtitle: 'Total Daily Energy',
      subtitleColor: 'text-text-tertiary',
    },
    {
      icon: Activity,
      label: 'Category',
      value: metrics.bmi_category || 'Normal',
      unit: '',
      subtitle: 'BMI Category',
      subtitleColor: bmiCategory.color,
    },
  ];

  return (
    <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {metricCards.map(({ icon: Icon, label, value, unit, subtitle, subtitleColor }) => (
        <div
          key={label}
          className="bg-background-elevated rounded-xl p-4 border border-border-primary"
        >
          <div className="flex items-center gap-2 mb-2">
            <Icon className="w-5 h-5 text-primary" />
            <span className="text-text-secondary text-sm">{label}</span>
          </div>
          <p className="text-2xl font-bold text-text-primary">
            {value}
            <span className="text-text-tertiary text-sm font-normal ml-1">{unit}</span>
          </p>
          <p className={`text-xs mt-1 ${subtitleColor}`}>{subtitle}</p>
        </div>
      ))}
    </div>
  );
}
