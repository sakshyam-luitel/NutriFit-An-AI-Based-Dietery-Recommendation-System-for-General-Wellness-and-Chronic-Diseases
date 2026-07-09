const getScoreConfig = (score) => {
  const percentage = score * 100;
  
  if (percentage >= 85) {
    return {
      label: 'Excellent',
      bgColor: 'bg-score-excellent/20',
      textColor: 'text-score-excellent',
      borderColor: 'border-score-excellent/30',
    };
  } else if (percentage >= 70) {
    return {
      label: 'Good',
      bgColor: 'bg-score-good/20',
      textColor: 'text-score-good',
      borderColor: 'border-score-good/30',
    };
  } else if (percentage >= 55) {
    return {
      label: 'Moderate',
      bgColor: 'bg-score-moderate/20',
      textColor: 'text-score-moderate',
      borderColor: 'border-score-moderate/30',
    };
  } else if (percentage >= 40) {
    return {
      label: 'Low',
      bgColor: 'bg-score-low/20',
      textColor: 'text-score-low',
      borderColor: 'border-score-low/30',
    };
  } else {
    return {
      label: 'Poor',
      bgColor: 'bg-score-poor/20',
      textColor: 'text-score-poor',
      borderColor: 'border-score-poor/30',
    };
  }
};

export function SuitabilityBadge({ score, size = 'sm', showLabel = true }) {
  const config = getScoreConfig(score);
  const percentage = Math.round(score * 100);

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2',
  };

  return (
    <div
      className={`
        inline-flex items-center gap-1.5 rounded-full font-semibold border
        ${config.bgColor} ${config.textColor} ${config.borderColor}
        ${sizeClasses[size]}
      `}
    >
      <span>{percentage}%</span>
      {showLabel && <span className="opacity-80">• {config.label}</span>}
    </div>
  );
}
