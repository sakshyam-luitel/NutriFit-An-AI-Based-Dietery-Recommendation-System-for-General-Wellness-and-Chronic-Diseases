import { Sun, Utensils, Moon } from 'lucide-react';

const categories = [
  { id: 'breakfast', label: 'Breakfast', icon: Sun },
  { id: 'lunch', label: 'Lunch', icon: Utensils },
  { id: 'dinner', label: 'Dinner', icon: Moon },
];

export function MealCategoryTabs({ activeCategory, onCategoryChange, recommendations }) {
  const getCount = (category) => {
    return recommendations?.[category]?.length || 0;
  };

  return (
    <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
      {categories.map(({ id, label, icon: Icon }) => {
        const isActive = activeCategory === id;
        const count = getCount(id);
        
        return (
          <button
            key={id}
            onClick={() => onCategoryChange(id)}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all
              ${isActive 
                ? 'bg-primary text-white' 
                : 'bg-background-elevated text-text-secondary hover:bg-background-tertiary hover:text-text-primary'
              }
            `}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
            <span className={`
              px-2 py-0.5 rounded-full text-sm
              ${isActive 
                ? 'bg-white/20' 
                : 'bg-background-tertiary'
              }
            `}>
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
