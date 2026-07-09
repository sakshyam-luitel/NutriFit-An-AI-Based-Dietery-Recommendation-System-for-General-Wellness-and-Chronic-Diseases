import { useState, useEffect } from 'react';
import { X, Flame, Dumbbell, Wheat, Droplet, Clock, Users } from 'lucide-react';
import * as recipeApi from '../../api/recommendations';

export function RecipeDetailModal({ recipeId, isOpen, onClose }) {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && recipeId) {
      loadRecipe();
    }
  }, [isOpen, recipeId]);

  const loadRecipe = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await recipeApi.getRecipeDetail(recipeId);
      // Handle different response formats
      const recipeData = data.recipe || data || {};

      if (!recipeData || Object.keys(recipeData).length === 0) {
        setError('Recipe data not available');
        return;
      }

      setRecipe(recipeData);
    } catch (err) {
      console.error('Recipe load error:', err);
      setError(err.message || 'Failed to load recipe details');
    } finally {
      setLoading(false);
    }
  };

  // Normalize instructions to array (backend may return a string)
  const getInstructions = (recipe) => {
    if (!recipe?.instructions) return [];
    if (Array.isArray(recipe.instructions)) return recipe.instructions;
    return recipe.instructions.split(/\.\s+/).filter(s => s.trim());
  };

  // Normalize ingredients to array
  const getIngredients = (recipe) => {
    if (!recipe?.ingredients) return [];
    if (Array.isArray(recipe.ingredients)) return recipe.ingredients;
    return recipe.ingredients.split(',').map(s => s.trim()).filter(Boolean);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative w-full max-w-2xl bg-background-elevated rounded-xl border border-border-primary shadow-lg">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 text-text-secondary hover:text-text-primary hover:bg-background-secondary rounded-lg transition-colors z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Content */}
          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-red-500 mb-2">Error loading recipe</p>
                <p className="text-text-secondary text-sm">{error}</p>
              </div>
            ) : recipe ? (
              <>
                {/* Recipe Header */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-primary/20 text-primary rounded text-xs font-medium capitalize">
                      {recipe.category || 'Recipe'}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-text-primary mb-2">
                    {recipe.name}
                  </h2>
                  {recipe.description && (
                    <p className="text-text-secondary">{recipe.description}</p>
                  )}
                </div>

                {/* Recipe Image */}
                {recipe.image_url && (
                  <div className="mb-6 rounded-lg overflow-hidden">
                    <img
                      src={recipe.image_url}
                      alt={recipe.name}
                      className="w-full h-64 object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Nutrition Facts */}
                <div className="mb-6 p-4 bg-background-secondary rounded-lg border border-border-secondary">
                  <h3 className="text-lg font-semibold text-text-primary mb-4">Nutrition Facts</h3>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <Flame className="w-5 h-5 text-orange-500" />
                      <div>
                        <p className="text-text-tertiary text-sm">Calories</p>
                        <p className="text-lg font-semibold text-text-primary">
                          {Math.round(recipe.nutrition?.calories || 0)} kcal
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Dumbbell className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="text-text-tertiary text-sm">Protein</p>
                        <p className="text-lg font-semibold text-text-primary">
                          {Math.round(recipe.nutrition?.protein_g || 0)}g
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Wheat className="w-5 h-5 text-yellow-500" />
                      <div>
                        <p className="text-text-tertiary text-sm">Carbs</p>
                        <p className="text-lg font-semibold text-text-primary">
                          {Math.round(recipe.nutrition?.carbohydrates_g || 0)}g
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Droplet className="w-5 h-5 text-red-500" />
                      <div>
                        <p className="text-text-tertiary text-sm">Fat</p>
                        <p className="text-lg font-semibold text-text-primary">
                          {Math.round(recipe.nutrition?.fat_g || 0)}g
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Additional Nutrients */}
                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border-primary">
                    <div>
                      <p className="text-text-tertiary text-xs">Fiber</p>
                      <p className="font-medium text-text-primary">
                        {(recipe.nutrition?.fiber_g || 0).toFixed(1)}g
                      </p>
                    </div>
                    <div>
                      <p className="text-text-tertiary text-xs">Sugar</p>
                      <p className="font-medium text-text-primary">
                        {(recipe.nutrition?.sugar_g || 0).toFixed(1)}g
                      </p>
                    </div>
                    <div>
                      <p className="text-text-tertiary text-xs">Saturated Fat</p>
                      <p className="font-medium text-text-primary">
                        {(recipe.nutrition?.saturated_fat_g || 0).toFixed(1)}g
                      </p>
                    </div>
                    <div>
                      <p className="text-text-tertiary text-xs">Sodium</p>
                      <p className="font-medium text-text-primary">
                        {Math.round(recipe.nutrition?.sodium_mg || 0)}mg
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recipe Meta */}
                {(recipe.cook_time || recipe.prep_time || recipe.servings) && (
                  <div className="mb-6 grid grid-cols-3 gap-4 p-4 bg-background-secondary rounded-lg border border-border-secondary">
                    {recipe.prep_time && (
                      <div>
                        <p className="text-text-tertiary text-sm mb-1">Prep Time</p>
                        <p className="text-lg font-semibold text-text-primary">{recipe.prep_time} min</p>
                      </div>
                    )}
                    {recipe.cook_time && (
                      <div>
                        <p className="text-text-tertiary text-sm mb-1">Cook Time</p>
                        <p className="text-lg font-semibold text-text-primary">{recipe.cook_time} min</p>
                      </div>
                    )}
                    {recipe.servings && (
                      <div>
                        <p className="text-text-tertiary text-sm mb-1">Servings</p>
                        <p className="text-lg font-semibold text-text-primary">{recipe.servings}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Ingredients */}
                {getIngredients(recipe).length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-text-primary mb-3">Ingredients</h3>
                    <ul className="space-y-2">
                      {getIngredients(recipe).map((ingredient, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-text-secondary">
                          <span className="inline-block w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                          <span>{ingredient}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Instructions */}
                {getInstructions(recipe).length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-text-primary mb-3">Instructions</h3>
                    <ol className="space-y-3">
                      {getInstructions(recipe).map((instruction, idx) => (
                        <li key={idx} className="flex gap-3 text-text-secondary">
                          <span className="inline-block w-6 h-6 bg-primary/20 text-primary rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0">
                            {idx + 1}
                          </span>
                          <span className="pt-0.5">{instruction}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 text-text-tertiary">
                No recipe data available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
