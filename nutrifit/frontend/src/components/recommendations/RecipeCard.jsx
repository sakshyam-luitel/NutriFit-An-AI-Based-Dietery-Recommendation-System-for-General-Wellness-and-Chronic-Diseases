// /**
//  * RecipeCard Component - FIXED VERSION
//  * 
//  * This version includes proper null checks for nutrition data
//  * Replace your existing RecipeCard.jsx with this file
//  */

// import { useState } from 'react';
// import { ShoppingCart, Info, Check, ChefHat } from 'lucide-react';
// import { useCart } from '../../context/CartContext';
// import { RecipeDetailModal } from './RecipeDetailModal';

// export function RecipeCard({ recipe, showScore = true }) {
//   const { addToCart } = useCart();
//   const [isAdding, setIsAdding] = useState(false);
//   const [added, setAdded] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [imgError, setImgError] = useState(false);

//   // Safely get nutrition values with defaults
//   // Handle both flat structure and nested nutrition object
//   const getNutritionValue = (key, defaultValue = 0) => {
//     if (!recipe) return defaultValue;
    
//     // Check if nutrition is nested
//     if (recipe.nutrition && typeof recipe.nutrition === 'object') {
//       return recipe.nutrition[key] ?? defaultValue;
//     }
    
//     // Check flat structure (e.g., recipe.calories, recipe.protein_g)
//     return recipe[key] ?? defaultValue;
//   };

//   // Get nutrition values safely
//   const calories = getNutritionValue('calories', 0);
//   const protein = getNutritionValue('protein_g', 0);
//   const carbs = getNutritionValue('carbohydrates_g', 0);
//   const fat = getNutritionValue('fat_g', 0);
//   const fiber = getNutritionValue('fiber_g', 0);
//   const sugar = getNutritionValue('sugar_g', 0);
//   const sodium = getNutritionValue('sodium_mg', 0);

//   // Safely get suitability score
//   const suitabilityScore = recipe?.suitability_score ?? 0;
//   const scorePercent = (suitabilityScore * 100).toFixed(0);

//   // Determine score color
//   const getScoreColor = (score) => {
//     if (score >= 0.8) return 'text-status-success';
//     if (score >= 0.6) return 'text-status-warning';
//     return 'text-status-error';
//   };

//   const handleAddToCart = async (e) => {
//     e?.stopPropagation(); // Prevent opening modal when clicking add to cart
//     if (!recipe?.id) return;

//     setIsAdding(true);
//     try {
//       const success = await addToCart(recipe.id, 1);
//       if (success) {
//         setAdded(true);
//         setTimeout(() => setAdded(false), 2000);
//       }
//     } catch (error) {
//       console.error('Failed to add to cart:', error);
//     } finally {
//       setIsAdding(false);
//     }
//   };

//   const handleCardClick = () => {
//     setShowModal(true);
//   };

//   // Don't render if recipe is missing
//   if (!recipe) {
//     return (
//       <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
//         <p className="text-text-tertiary">Recipe data unavailable</p>
//       </div>
//     );
//   }

//   return (
//     <>
//       <div
//         onClick={handleCardClick}
//         className="bg-background-elevated rounded-xl overflow-hidden border border-border-primary hover:border-primary/50 transition-all duration-300 group cursor-pointer"
//       >
//         {/* Image or Placeholder */}
//         <div className="relative h-48 bg-background-secondary">
//           {console.log(recipe.image_url)}
//         {recipe.image_url && !imgError ? (
//           <img
//             src={recipe.image_url}
//             alt={recipe.name || 'Recipe'}
//             className="w-full h-full object-cover"
//             onError={() => setImgError(true)}
//           />
//         ) : (
//           <div className="w-full h-full flex items-center justify-center">
//             <ChefHat className="w-16 h-16 text-text-tertiary" />
//           </div>
//         )}
        
//         {/* Score Badge */}
//         {showScore && suitabilityScore > 0 && (
//           <div className={`absolute top-3 right-3 px-3 py-1 rounded-full bg-background-elevated/90 backdrop-blur-sm font-semibold ${getScoreColor(suitabilityScore)}`}>
//             {scorePercent}% match
//           </div>
//         )}
        
//         {/* Cuisine Badge */}
//         {recipe.cuisine_type && (
//           <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-primary/90 text-white text-sm font-medium">
//             {recipe.cuisine_type}
//           </div>
//         )}
//       </div>

//       {/* Content */}
//       <div className="p-4">
//         {/* Title */}
//         <h3 className="text-lg font-semibold text-text-primary mb-2 line-clamp-2">
//           {recipe.name || 'Unnamed Recipe'}
//         </h3>

//         {/* Nutrition Grid */}
//         <div className="grid grid-cols-4 gap-2 mb-4">
//           <NutritionItem label="Cal" value={calories} unit="" />
//           <NutritionItem label="Protein" value={protein} unit="g" />
//           <NutritionItem label="Carbs" value={carbs} unit="g" />
//           <NutritionItem label="Fat" value={fat} unit="g" />
//         </div>

//         {/* Additional Nutrition (expandable) */}
//         <div className="grid grid-cols-3 gap-2 mb-4 text-xs">
//           <NutritionItemSmall label="Fiber" value={fiber} unit="g" />
//           <NutritionItemSmall label="Sugar" value={sugar} unit="g" />
//           <NutritionItemSmall label="Sodium" value={sodium} unit="mg" />
//         </div>

//         {/* Add to Cart Button */}
//         <button
//           onClick={handleAddToCart}
//           disabled={isAdding || added}
//           className={`w-full py-2 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-all duration-300 ${
//             added
//               ? 'bg-status-success text-white'
//               : 'bg-primary hover:bg-primary-hover text-white'
//           } disabled:opacity-50`}
//         >
//           {added ? (
//             <>
//               <Check className="w-5 h-5" />
//               Added!
//             </>
//           ) : (
//             <>
//               <ShoppingCart className="w-5 h-5" />
//               {isAdding ? 'Adding...' : 'Add to Cart'}
//             </>
//           )}
//         </button>
//       </div>
//       </div>

//       {/* Recipe Detail Modal */}
//       <RecipeDetailModal
//         recipe={recipe}
//         isOpen={showModal}
//         onClose={() => setShowModal(false)}
//         onAddToCart={() => {
//           handleAddToCart();
//           setShowModal(false);
//         }}
//       />
//     </>
//   );
// }

// // Helper component for nutrition display
// function NutritionItem({ label, value, unit }) {
//   // Safely format the value
//   const displayValue = typeof value === 'number' 
//     ? (Number.isInteger(value) ? value : value.toFixed(1))
//     : '0';
    
//   return (
//     <div className="text-center p-2 bg-background-secondary rounded-lg">
//       <p className="text-text-tertiary text-xs">{label}</p>
//       <p className="text-text-primary font-semibold">
//         {displayValue}{unit}
//       </p>
//     </div>
//   );
// }

// // Smaller nutrition item for secondary info
// function NutritionItemSmall({ label, value, unit }) {
//   const displayValue = typeof value === 'number' 
//     ? (Number.isInteger(value) ? value : value.toFixed(1))
//     : '0';
    
//   return (
//     <div className="text-center">
//       <span className="text-text-tertiary">{label}: </span>
//       <span className="text-text-secondary">{displayValue}{unit}</span>
//     </div>
//   );
// }

// export default RecipeCard;

import { useState, useEffect } from 'react';
import { ShoppingCart, Check, ChefHat } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { RecipeDetailModal } from './RecipeDetailModal';

export function RecipeCard({ recipe, showScore = true }) {
  const { addToCart, items } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [imgUrl, setImgUrl] = useState(recipe?.image_url || '');
  const [imgError, setImgError] = useState(false);

  // Check if recipe is already in cart
  const isInCart = items && items.some(item => item.recipe_id === recipe?.id);

  // Fetch image dynamically if no image URL
  useEffect(() => {
    if (!imgUrl && recipe?.name) {
      fetchRecipeImage(recipe.name).then(url => {
        if (url) setImgUrl(url);
      });
    }
  }, [recipe?.name, imgUrl]);

  // --- Nutrition helpers ---
  const getNutritionValue = (key, defaultValue = 0) => {
    if (!recipe) return defaultValue;
    if (recipe.nutrition && typeof recipe.nutrition === 'object') {
      return recipe.nutrition[key] ?? defaultValue;
    }
    return recipe[key] ?? defaultValue;
  };

  const calories = getNutritionValue('calories');
  const protein = getNutritionValue('protein_g');
  const carbs = getNutritionValue('carbohydrates_g');
  const fat = getNutritionValue('fat_g');
  const fiber = getNutritionValue('fiber_g');
  const sugar = getNutritionValue('sugar_g');
  const sodium = getNutritionValue('sodium_mg');

  const suitabilityScore = recipe?.suitability_score ?? 0;
  const scorePercent = (suitabilityScore * 100).toFixed(0);

  const getScoreColor = (score) => {
    if (score >= 0.8) return 'text-status-success';
    if (score >= 0.6) return 'text-status-warning';
    return 'text-status-error';
  };

  const handleAddToCart = async (e) => {
    e?.stopPropagation();
    if (!recipe?.id) return;
    setIsAdding(true);
    try {
      const success = await addToCart(recipe.id, 1);
      if (success) {
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleCardClick = () => setShowModal(true);

  if (!recipe) {
    return (
      <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
        <p className="text-text-tertiary">Recipe data unavailable</p>
      </div>
    );
  }

  return (
    <>
      <div
        onClick={handleCardClick}
        className="bg-background-elevated rounded-xl overflow-hidden border border-border-primary hover:border-primary/50 transition-all duration-300 group cursor-pointer"
      >
        {/* Image */}
        <div className="relative h-48 bg-background-secondary">
          {imgUrl && !imgError ? (
            <img
              src={imgUrl}
              alt={recipe.name || 'Recipe'}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ChefHat className="w-16 h-16 text-text-tertiary" />
            </div>
          )}

          {/* Score Badge */}
          {showScore && suitabilityScore > 0 && (
            <div className={`absolute top-3 right-3 px-3 py-1 rounded-full bg-background-elevated/90 backdrop-blur-sm font-semibold ${getScoreColor(suitabilityScore)}`}>
              {scorePercent}% match
            </div>
          )}

          {/* Cuisine Badge */}
          {recipe.cuisine_type && (
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-primary/90 text-white text-sm font-medium">
              {recipe.cuisine_type}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="text-lg font-semibold text-text-primary mb-2 line-clamp-2">
            {recipe.name || 'Unnamed Recipe'}
          </h3>

          <div className="grid grid-cols-4 gap-2 mb-4">
            <NutritionItem label="Cal" value={calories} unit="" />
            <NutritionItem label="Protein" value={protein} unit="g" />
            <NutritionItem label="Carbs" value={carbs} unit="g" />
            <NutritionItem label="Fat" value={fat} unit="g" />
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4 text-xs">
            <NutritionItemSmall label="Fiber" value={fiber} unit="g" />
            <NutritionItemSmall label="Sugar" value={sugar} unit="g" />
            <NutritionItemSmall label="Sodium" value={sodium} unit="mg" />
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isAdding || added || isInCart}
            className={`w-full py-2 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-all duration-300 ${
              isInCart
                ? 'bg-text-tertiary text-white cursor-not-allowed'
                : added
                ? 'bg-status-success text-white'
                : 'bg-primary hover:bg-primary-hover text-white'
            } disabled:opacity-50`}
          >
            {isInCart ? (
              <>
                <Check className="w-5 h-5" /> Already in Cart
              </>
            ) : added ? (
              <>
                <Check className="w-5 h-5" /> Added!
              </>
            ) : (
              <>
                <ShoppingCart className="w-5 h-5" /> {isAdding ? 'Adding...' : 'Add to Cart'}
              </>
            )}
          </button>
        </div>
      </div>

      <RecipeDetailModal
        recipe={recipe}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onAddToCart={() => {
          handleAddToCart();
          setShowModal(false);
        }}
      />
    </>
  );
}

// Nutrition helpers
function NutritionItem({ label, value, unit }) {
  const displayValue = typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(1)) : '0';
  return (
    <div className="text-center p-2 bg-background-secondary rounded-lg">
      <p className="text-text-tertiary text-xs">{label}</p>
      <p className="text-text-primary font-semibold">{displayValue}{unit}</p>
    </div>
  );
}

function NutritionItemSmall({ label, value, unit }) {
  const displayValue = typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(1)) : '0';
  return (
    <div className="text-center">
      <span className="text-text-tertiary">{label}: </span>
      <span className="text-text-secondary">{displayValue}{unit}</span>
    </div>
  );
}

// --- Fetch image from Unsplash dynamically ---
async function fetchRecipeImage(recipeName) {
  const accessKey = 'HA2f1PES-4B860JEwBsuUmM6UGCXLzwyY-UsoZxi-QA'; // <-- Replace with your key
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(recipeName)}&client_id=${accessKey}&per_page=1`;

  try {
    const res = await fetch(url);
    const data = await res.json();
    
    if (data.results && data.results.length > 0) {
      return data.results[0].urls.small; // pick small image
    }
  } catch (err) {
    console.error('Error fetching recipe image:', err);
  }
  return null;
}

export default RecipeCard;

