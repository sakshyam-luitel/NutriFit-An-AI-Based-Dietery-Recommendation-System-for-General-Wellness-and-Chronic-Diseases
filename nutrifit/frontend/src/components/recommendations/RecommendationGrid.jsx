import { RecipeCard } from './RecipeCard';
import { Utensils } from 'lucide-react';

export function RecommendationGrid({ recipes, category }) {
  if (!recipes || recipes.length === 0) {
    return (
      <div className="text-center py-12 bg-background-elevated rounded-xl">
        <Utensils className="w-12 h-12 text-text-tertiary mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-text-primary mb-2">
          No {category} recipes found
        </h3>
        <p className="text-text-secondary">
          Try adjusting your health profile to see more recommendations.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} />
      ))}
    </div>
  );
}
