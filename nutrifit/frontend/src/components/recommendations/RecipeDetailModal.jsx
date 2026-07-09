// /**
//  * Recipe Detail Modal
//  * Shows full recipe information including nutrition, ingredients, and instructions
//  */

// import { useState } from 'react';
// import { X, ChefHat, Clock, Users, Flame, Scale } from 'lucide-react';
// import Button from '../common/Button';

// export function RecipeDetailModal({ recipe, isOpen, onClose, onAddToCart }) {
//   const [imgError, setImgError] = useState(false);
//   if (!isOpen || !recipe) return null;

//   const nutrition = recipe.nutrition || {};

//   // Format nutrition display
//   const nutritionItems = [
//     { label: 'Calories', value: nutrition.calories || 0, unit: 'kcal', icon: Flame },
//     { label: 'Protein', value: nutrition.protein_g || 0, unit: 'g', icon: Scale },
//     { label: 'Carbohydrates', value: nutrition.carbohydrates_g || 0, unit: 'g', icon: Scale },
//     { label: 'Fat', value: nutrition.fat_g || 0, unit: 'g', icon: Scale },
//     { label: 'Saturated Fat', value: nutrition.saturated_fat_g || 0, unit: 'g' },
//     { label: 'Fiber', value: nutrition.fiber_g || 0, unit: 'g' },
//     { label: 'Sugar', value: nutrition.sugar_g || 0, unit: 'g' },
//     { label: 'Sodium', value: nutrition.sodium_mg || 0, unit: 'mg' },
//   ];

//   // Get suitability score
//   const suitabilityScore = recipe.suitability_score || 0;
//   const scorePercent = (suitabilityScore * 100).toFixed(0);

//   const getScoreColor = (score) => {
//     if (score >= 0.8) return 'text-status-success';
//     if (score >= 0.6) return 'text-status-warning';
//     return 'text-status-error';
//   };

//   const handleAddToCart = () => {
//     if (onAddToCart) {
//       onAddToCart(recipe);
//     }
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
//       <div className="bg-background-elevated rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
//         {/* Header with Image */}
//         <div className="relative">
//           {recipe.image_url && !imgError ? (
//             <img
//               src={recipe.image_url}
//               alt={recipe.name}
//               className="w-full h-64 object-cover rounded-t-xl"
//               onError={() => setImgError(true)}
//             />
//           ) : (
//             <div className="w-full h-64 bg-background-secondary flex items-center justify-center rounded-t-xl">
//               <ChefHat className="w-24 h-24 text-text-tertiary" />
//             </div>
//           )}

//           {/* Close Button */}
//           <button
//             onClick={onClose}
//             className="absolute top-4 right-4 p-2 bg-background-elevated/90 backdrop-blur-sm rounded-full hover:bg-background-elevated transition-colors"
//           >
//             <X className="w-6 h-6 text-text-primary" />
//           </button>

//           {/* Score Badge */}
//           {suitabilityScore > 0 && (
//             <div className={`absolute top-4 left-4 px-4 py-2 rounded-full bg-background-elevated/90 backdrop-blur-sm font-bold text-lg ${getScoreColor(suitabilityScore)}`}>
//               {scorePercent}% Match
//             </div>
//           )}
//         </div>

//         {/* Content */}
//         <div className="p-6">
//           {/* Title and Meta */}
//           <div className="mb-6">
//             <h2 className="text-3xl font-bold text-text-primary mb-2">
//               {recipe.name}
//             </h2>

//             {recipe.description && (
//               <p className="text-text-secondary mb-4">{recipe.description}</p>
//             )}

//             {/* Meta Info */}
//             <div className="flex flex-wrap gap-4 text-sm text-text-tertiary">
//               {recipe.cuisine_type && (
//                 <div className="flex items-center gap-2">
//                   <ChefHat className="w-4 h-4" />
//                   <span className="capitalize">{recipe.cuisine_type}</span>
//                 </div>
//               )}
//               {recipe.meal_type && (
//                 <div className="flex items-center gap-2">
//                   <Clock className="w-4 h-4" />
//                   <span className="capitalize">{recipe.meal_type}</span>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Nutritional Information */}
//           <div className="mb-6">
//             <h3 className="text-xl font-semibold text-text-primary mb-4">
//               Nutritional Information
//             </h3>
//             <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
//               {nutritionItems.map(({ label, value, unit, icon: Icon }) => (
//                 <div key={label} className="bg-background-secondary rounded-lg p-3">
//                   <div className="flex items-center gap-2 mb-1">
//                     {Icon && <Icon className="w-4 h-4 text-primary" />}
//                     <p className="text-xs text-text-tertiary">{label}</p>
//                   </div>
//                   <p className="text-lg font-semibold text-text-primary">
//                     {typeof value === 'number' ? value.toFixed(1) : value}
//                     <span className="text-sm text-text-secondary ml-1">{unit}</span>
//                   </p>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Ingredients */}
//           {recipe.ingredients && recipe.ingredients.length > 0 && (
//             <div className="mb-6">
//               <h3 className="text-xl font-semibold text-text-primary mb-4">
//                 Ingredients
//               </h3>
//               <ul className="list-disc list-inside space-y-2 text-text-secondary">
//                 {recipe.ingredients.map((ingredient, index) => (
//                   <li key={index}>{ingredient}</li>
//                 ))}
//               </ul>
//             </div>
//           )}

//           {/* Instructions */}
//           {recipe.instructions && recipe.instructions !== 'See recipe details for full instructions.' && (
//             <div className="mb-6">
//               <h3 className="text-xl font-semibold text-text-primary mb-4">
//                 Instructions
//               </h3>
//               <div className="text-text-secondary whitespace-pre-line">
//                 {recipe.instructions}
//               </div>
//             </div>
//           )}

//           {/* Keywords/Tags */}
//           {recipe.keywords && recipe.keywords.length > 0 && (
//             <div className="mb-6">
//               <h3 className="text-xl font-semibold text-text-primary mb-4">
//                 Tags
//               </h3>
//               <div className="flex flex-wrap gap-2">
//                 {recipe.keywords.map((keyword, index) => (
//                   <span
//                     key={index}
//                     className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
//                   >
//                     {keyword}
//                   </span>
//                 ))}
//               </div>
//             </div>
//           )}

//           {/* Source Link */}
//           {recipe.recipe_url && (
//             <div className="mb-6">
//               <a
//                 href={recipe.recipe_url}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="text-primary hover:underline"
//               >
//                 View original recipe on Food.com →
//               </a>
//             </div>
//           )}

//           {/* Action Buttons */}
//           <div className="flex gap-4">
//             <Button
//               onClick={handleAddToCart}
//               className="flex-1 flex items-center justify-center gap-2"
//             >
//               Add to Cart
//             </Button>
//             <Button
//               variant="secondary"
//               onClick={onClose}
//               className="px-8"
//             >
//               Close
//             </Button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default RecipeDetailModal;


import { useState, useEffect } from 'react';
import { X, ChefHat, Clock, Users, Flame, Scale, Activity } from 'lucide-react';
import Button from '../common/Button';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

// Add your Unsplash Access Key here
const UNSPLASH_ACCESS_KEY = 'HA2f1PES-4B860JEwBsuUmM6UGCXLzwyY-UsoZxi-QA';

export function RecipeDetailModal({ recipe, isOpen, onClose, onAddToCart }) {
  const [imgError, setImgError] = useState(false);
  const [isLogging, setIsLogging] = useState(false);
  const { addToast } = useToast();

  const handleLogMeal = async () => {
    try {
      setIsLogging(true);
      // Fetch daily summary to verify thresholds first
      const summaryRes = await api.get('/daily-summary/');
      const { consumed, target } = summaryRes.data;

      // Extract nutrition
      const nutrition = recipe.nutrition || {};
      const cal = nutrition.calories || 0;
      
      const newCalTotal = consumed.calories + cal;

      let warningMessage = '';
      if (newCalTotal > target.target_calories) {
        warningMessage = `Warning: This meal puts you ${Math.round(newCalTotal - target.target_calories)} kcal over your daily calorie threshold!`;
      }

      // Log it
      await api.post('/meal-logs/', {
        meal_type: 'Snack',
        recipe_id: recipe.id,
        recipe_name: recipe.name,
        calories: cal,
        protein: nutrition.protein_g || 0,
        carbs: nutrition.carbohydrates_g || 0,
        fat: nutrition.fat_g || 0,
      });

      addToast('Meal logged to tracker.', 'success');
      if (warningMessage) {
        // Show warning toast if over threshold
        setTimeout(() => addToast(warningMessage, 'error', 6000), 500);
      }
      
    } catch (err) {
      console.error(err);
      addToast('Failed to log meal', 'error');
    } finally {
      setIsLogging(false);
    }
  };
  const [unsplashImg, setUnsplashImg] = useState(null);

  // Fetch image from Unsplash if recipe.image_url is missing or fails
  useEffect(() => {
    if (!isOpen || !recipe) return;

    if ((!recipe.image_url || imgError) && recipe.name) {
      const query = encodeURIComponent(recipe.name);
      fetch(`https://api.unsplash.com/search/photos?query=${query}&client_id=${UNSPLASH_ACCESS_KEY}&orientation=landscape&per_page=1`)
        .then((res) => res.json())
        .then((data) => {
          if (data.results && data.results[0]) {
            setUnsplashImg(data.results[0].urls.small);
          }
        })
        .catch((err) => console.error('Unsplash image fetch error:', err));
    }
  }, [recipe, imgError, isOpen]);

  if (!isOpen || !recipe) return null;

  const nutrition = recipe.nutrition || {};

  const nutritionItems = [
    { label: 'Calories', value: nutrition.calories || 0, unit: 'kcal', icon: Flame },
    { label: 'Protein', value: nutrition.protein_g || 0, unit: 'g', icon: Scale },
    { label: 'Carbohydrates', value: nutrition.carbohydrates_g || 0, unit: 'g', icon: Scale },
    { label: 'Fat', value: nutrition.fat_g || 0, unit: 'g', icon: Scale },
    { label: 'Saturated Fat', value: nutrition.saturated_fat_g || 0, unit: 'g' },
    { label: 'Fiber', value: nutrition.fiber_g || 0, unit: 'g' },
    { label: 'Sugar', value: nutrition.sugar_g || 0, unit: 'g' },
    { label: 'Sodium', value: nutrition.sodium_mg || 0, unit: 'mg' },
  ];

  const suitabilityScore = recipe.suitability_score || 0;
  const scorePercent = (suitabilityScore * 100).toFixed(0);
  const getScoreColor = (score) => {
    if (score >= 0.8) return 'text-status-success';
    if (score >= 0.6) return 'text-status-warning';
    return 'text-status-error';
  };

  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const handleAddToCart = async () => {
    try {
      setIsAddingToCart(true);
      const summaryRes = await api.get('/daily-summary/');
      const { consumed, target } = summaryRes.data;
      
      const cal = (recipe.nutrition || {}).calories || 0;
      const newCalTotal = consumed.calories + cal;

      if (newCalTotal > target.target_calories) {
        addToast(`Warning: Adding this puts you ${Math.round(newCalTotal - target.target_calories)} kcal over your daily threshold!`, 'warning');
      }

      if (onAddToCart) {
        onAddToCart(recipe);
      }
    } catch (err) {
      console.error(err);
      if (onAddToCart) onAddToCart(recipe);
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
      <div className="bg-background-elevated rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header with Image */}
        <div className="relative">
          {(!recipe.image_url || imgError) && unsplashImg ? (
            <img
              src={unsplashImg}
              alt={recipe.name}
              className="w-full h-64 object-cover rounded-t-xl"
            />
          ) : recipe.image_url && !imgError ? (
            <img
              src={recipe.image_url}
              alt={recipe.name}
              className="w-full h-64 object-cover rounded-t-xl"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-64 bg-background-secondary flex items-center justify-center rounded-t-xl">
              <ChefHat className="w-24 h-24 text-text-tertiary" />
            </div>
          )}

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-background-elevated/90 backdrop-blur-sm rounded-full hover:bg-background-elevated transition-colors"
          >
            <X className="w-6 h-6 text-text-primary" />
          </button>

          {/* Score Badge */}
          {suitabilityScore > 0 && (
            <div className={`absolute top-4 left-4 px-4 py-2 rounded-full bg-background-elevated/90 backdrop-blur-sm font-bold text-lg ${getScoreColor(suitabilityScore)}`}>
              {scorePercent}% Match
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Title and Meta */}
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-text-primary mb-2">{recipe.name}</h2>
            {recipe.description && <p className="text-text-secondary mb-4">{recipe.description}</p>}
            <div className="flex flex-wrap gap-4 text-sm text-text-tertiary">
              {recipe.cuisine_type && (
                <div className="flex items-center gap-2">
                  <ChefHat className="w-4 h-4" />
                  <span className="capitalize">{recipe.cuisine_type}</span>
                </div>
              )}
              {recipe.meal_type && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span className="capitalize">{recipe.meal_type}</span>
                </div>
              )}
            </div>
          </div>

          {/* Nutrition */}
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-text-primary mb-4">Nutritional Information</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {nutritionItems.map(({ label, value, unit, icon: Icon }) => (
                <div key={label} className="bg-background-secondary rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    {Icon && <Icon className="w-4 h-4 text-primary" />}
                    <p className="text-xs text-text-tertiary">{label}</p>
                  </div>
                  <p className="text-lg font-semibold text-text-primary">
                    {typeof value === 'number' ? value.toFixed(1) : value}
                    <span className="text-sm text-text-secondary ml-1">{unit}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Ingredients */}
          {recipe.ingredients && recipe.ingredients.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-text-primary mb-4">Ingredients</h3>
              <ul className="list-disc list-inside space-y-2 text-text-secondary">
                {recipe.ingredients.map((ingredient, index) => (
                  <li key={index}>{ingredient}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Instructions */}
          {recipe.instructions && recipe.instructions !== 'See recipe details for full instructions.' && (
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-text-primary mb-4">Instructions</h3>
              <div className="text-text-secondary whitespace-pre-line">{recipe.instructions}</div>
            </div>
          )}

          {/* Keywords/Tags */}
          {recipe.keywords && recipe.keywords.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-text-primary mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {recipe.keywords.map((keyword, index) => (
                  <span key={index} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">{keyword}</span>
                ))}
              </div>
            </div>
          )}

          {/* Source Link */}
          {recipe.recipe_url && (
            <div className="mb-6">
              <a href={recipe.recipe_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                View original recipe on Food.com →
              </a>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button onClick={handleLogMeal} disabled={isLogging} variant="secondary" className="flex items-center justify-center gap-2 px-6">
              <Activity className="w-5 h-5" />
              {isLogging ? 'Logging...' : 'Log to Tracker'}
            </Button>
            <Button onClick={handleAddToCart} disabled={isAddingToCart} className="flex-1 flex items-center justify-center gap-2">
              {isAddingToCart ? 'Checking Limits...' : 'Add to Cart'}
            </Button>
            <Button variant="secondary" onClick={onClose} className="px-8">
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RecipeDetailModal;
