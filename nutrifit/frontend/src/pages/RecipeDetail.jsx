import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Users, Plus, Check, Utensils } from 'lucide-react';
import { getRecipe } from '../api/recommendations';
import  Button  from '../components/common/Button';
import  Spinner  from '../components/common/Spinner';
import { SuitabilityBadge } from '../components/recommendations/SuitabilityBadge';
import { NutritionBarChart } from '../components/charts/NutritionBarChart';
import { MacroBreakdown } from '../components/charts/MacroBreakdown';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, items } = useCart();
  const { success, error: showError } = useToast();
  
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState(null);

  const isInCart = items.some(item => item.recipe_id === parseInt(id));

  useEffect(() => {
    fetchRecipe();
  }, [id]);

  const fetchRecipe = async () => {
    setLoading(true);
    try {
      const data = await getRecipe(id);
      setRecipe(data);
    } catch (err) {
      setError(err.message || 'Failed to load recipe');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await addToCart(parseInt(id));
      success('Recipe added to cart!');
    } catch (err) {
      showError('Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-text-primary mb-2">Recipe not found</h2>
          <p className="text-text-secondary mb-4">{error || 'The recipe you\'re looking for doesn\'t exist.'}</p>
          <Button onClick={() => navigate('/recommendations')}>
            Back to Recommendations
          </Button>
        </div>
      </div>
    );
  }

  // Handle both flat and nested nutrition structures
  const n = recipe.nutrition || {};
  const calories = n.calories ?? recipe.calories ?? 0;
  const protein = n.protein_g ?? recipe.protein ?? 0;
  const carbs = n.carbohydrates_g ?? recipe.carbs ?? 0;
  const fat = n.fat_g ?? recipe.fat ?? 0;
  const fiber = n.fiber_g ?? recipe.fiber ?? 0;
  const sugar = n.sugar_g ?? recipe.sugar ?? 0;
  const sodium = n.sodium_mg ?? recipe.sodium ?? 0;

  const nutritionData = [
    { name: 'Calories', value: calories, unit: 'kcal', max: 800, color: '#3b82f6' },
    { name: 'Protein', value: protein, unit: 'g', max: 50, color: '#10b981' },
    { name: 'Carbs', value: carbs, unit: 'g', max: 100, color: '#f59e0b' },
    { name: 'Fat', value: fat, unit: 'g', max: 40, color: '#ef4444' },
    { name: 'Fiber', value: fiber, unit: 'g', max: 15, color: '#8b5cf6' },
    { name: 'Sugar', value: sugar, unit: 'g', max: 30, color: '#ec4899' },
    { name: 'Sodium', value: sodium, unit: 'mg', max: 1000, color: '#6366f1' },
  ];

  return (
    <div className="min-h-screen bg-background-primary">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        {/* Recipe Header */}
        <div className="bg-background-elevated rounded-xl p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium capitalize">
                  {recipe.category}
                </span>
                <span className="px-3 py-1 bg-background-tertiary text-text-secondary rounded-full text-sm">
                  {recipe.cuisine}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-text-primary mb-2">{recipe.name}</h1>
              {recipe.description && (
                <p className="text-text-secondary mb-4">{recipe.description}</p>
              )}
              <div className="flex items-center gap-6 text-text-secondary">
                {recipe.prep_time && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    <span>{recipe.prep_time} min</span>
                  </div>
                )}
                {recipe.servings && (
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    <span>{recipe.servings} servings</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end gap-4">
              {recipe.suitability_score !== undefined && (
                <SuitabilityBadge score={recipe.suitability_score} size="lg" />
              )}
              <Button
                onClick={handleAddToCart}
                disabled={isInCart || adding}
                loading={adding}
                className="flex items-center gap-2"
              >
                {isInCart ? (
                  <>
                    <Check className="w-5 h-5" />
                    In Cart
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    Add to Cart
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Nutrition Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Macro Breakdown Pie Chart */}
          <div className="bg-background-elevated rounded-xl p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4">Macro Breakdown</h2>
            <MacroBreakdown
              protein={protein}
              carbs={carbs}
              fat={fat}
            />
          </div>

          {/* Nutrition Bar Chart */}
          <div className="bg-background-elevated rounded-xl p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4">Nutrition Facts</h2>
            <NutritionBarChart data={nutritionData} />
          </div>
        </div>

        {/* Detailed Nutrition Table */}
        <div className="bg-background-elevated rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold text-text-primary mb-4">Detailed Nutrition</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {nutritionData.map((item) => (
              <div key={item.name} className="bg-background-tertiary rounded-lg p-4">
                <p className="text-text-tertiary text-sm">{item.name}</p>
                <p className="text-text-primary text-xl font-semibold">
                  {(item.value ?? 0).toFixed(1)}
                  <span className="text-text-secondary text-sm ml-1">{item.unit}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Ingredients */}
        {recipe.ingredients && recipe.ingredients.length > 0 && (
          <div className="bg-background-elevated rounded-xl p-6 mb-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4">Ingredients</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="flex items-center gap-2 text-text-secondary">
                  <Utensils className="w-4 h-4 text-primary" />
                  {ingredient}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Instructions */}
        {recipe.instructions && recipe.instructions.length > 0 && (
          <div className="bg-background-elevated rounded-xl p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4">Instructions</h2>
            <ol className="space-y-4">
              {recipe.instructions.map((step, index) => (
                <li key={index} className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-semibold">
                    {index + 1}
                  </span>
                  <p className="text-text-secondary pt-1">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
