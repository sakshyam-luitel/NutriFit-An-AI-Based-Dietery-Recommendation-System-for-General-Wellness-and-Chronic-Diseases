import { useState } from 'react';
import { Trash2, Flame, Dumbbell, Wheat } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { RecipeDetailModal } from './RecipeDetailModal';

export function CartItem({ item }) {
  const { removeFromCart } = useCart();
  const { success, error: showError } = useToast();
  const [removing, setRemoving] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const handleRemove = async () => {
    setRemoving(true);
    try {
      await removeFromCart(item.id);
      success('Recipe removed from cart');
    } catch (err) {
      showError('Failed to remove recipe');
    } finally {
      setRemoving(false);
    }
  };

  // Use recipe data from item - backend now includes full recipe object
  const recipe = item.recipe || {
    id: item.recipe_id,
    name: item.recipe_name || `Recipe #${item.recipe_id}`,
    nutrition: {},
    cuisine_type: 'Unknown',
  };

  const nutrition = recipe.nutrition || {};

  return (
    <>
      <div className="bg-background-elevated rounded-xl p-4 border border-border-primary">
        <div className="flex items-start gap-4">
          {/* Recipe Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 bg-primary/20 text-primary rounded text-xs font-medium capitalize">
                {recipe.cuisine_type || 'meal'}
              </span>
            </div>
            <button
              onClick={() => setShowDetails(true)}
              className="text-lg font-semibold text-text-primary hover:text-primary transition-colors line-clamp-1 text-left cursor-pointer"
            >
              {recipe.name}
            </button>

            {/* Macros */}
            <div className="flex items-center gap-4 mt-2 text-sm">
              <div className="flex items-center gap-1 text-text-secondary">
                <Flame className="w-4 h-4" />
                <span>{Math.round(nutrition.calories || 0)} kcal</span>
              </div>
              <div className="flex items-center gap-1 text-text-secondary">
                <Dumbbell className="w-4 h-4" />
                <span>{Math.round(nutrition.protein_g || 0)}g</span>
              </div>
              <div className="flex items-center gap-1 text-text-secondary">
                <Wheat className="w-4 h-4" />
                <span>{Math.round(nutrition.carbohydrates_g || 0)}g</span>
              </div>
            </div>
          </div>

          {/* Quantity & Remove */}
          <div className="flex items-center gap-3">
            <span className="text-text-secondary text-sm">
              Qty: {item.quantity}
            </span>
            <button
              onClick={handleRemove}
              disabled={removing}
              className="p-2 text-text-tertiary hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
            >
              {removing ? (
                <div className="w-5 h-5 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
              ) : (
                <Trash2 className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Recipe Detail Modal */}
      <RecipeDetailModal
        recipeId={recipe.id}
        isOpen={showDetails}
        onClose={() => setShowDetails(false)}
      />
    </>
  );
}
