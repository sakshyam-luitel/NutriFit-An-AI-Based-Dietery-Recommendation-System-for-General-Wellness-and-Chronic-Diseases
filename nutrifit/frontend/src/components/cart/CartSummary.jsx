import { Sun, Utensils, Moon, UtensilsCrossed } from 'lucide-react';

export function CartSummary({ items }) {
  // Get recommendations from session storage to map recipe IDs to categories
  const getRecipeCategoryFromStorage = () => {
    try {
      const recommendations = sessionStorage.getItem('recommendations');
      if (recommendations) {
        return JSON.parse(recommendations);
      }
    } catch (e) {
      console.error('Error parsing recommendations:', e);
    }
    return { breakfast: [], lunch: [], dinner: [] };
  };

  const recommendations = getRecipeCategoryFromStorage();

  // Debug logging
  console.log('CartSummary - Items:', items);
  console.log('CartSummary - Recommendations:', recommendations);

  // Create a map of recipe ID to category
  const recipeIdToCategoryMap = {};
  Object.entries(recommendations).forEach(([category, recipes]) => {
    if (Array.isArray(recipes)) {
      recipes.forEach(recipe => {
        recipeIdToCategoryMap[recipe.id] = category;
      });
    }
  });

  console.log('CartSummary - Recipe to Category Map:', recipeIdToCategoryMap);

  // Group items by meal category
  const categoryCounts = items.reduce((acc, item) => {
    let category;

    // First, try to get category from the recipe ID mapping (recommendations)
    if (recipeIdToCategoryMap[item.recipe_id]) {
      category = recipeIdToCategoryMap[item.recipe_id];
    }
    // Then try from recipe object
    else if (item.recipe && item.recipe.category) {
      category = item.recipe.category.toLowerCase().trim();
    }
    // Then try from item category
    else if (item.category) {
      category = item.category.toLowerCase().trim();
    }
    // Default fallback
    else {
      category = 'other';
    }

    // Map similar categories
    if (category === 'breakfast' || category === 'b') {
      category = 'breakfast';
    } else if (category === 'lunch' || category === 'l') {
      category = 'lunch';
    } else if (category === 'dinner' || category === 'd') {
      category = 'dinner';
    }

    acc[category] = (acc[category] || 0) + (item.quantity || 1);
    return acc;
  }, {});

  const categories = [
    { id: 'breakfast', label: 'Breakfast', icon: Sun },
    { id: 'lunch', label: 'Lunch', icon: Utensils },
    { id: 'dinner', label: 'Dinner', icon: Moon },
  ];

  const totalItems = items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  return (
    <div className="bg-background-elevated rounded-xl p-6 border border-border-primary">
      <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
        <UtensilsCrossed className="w-5 h-5 text-primary" />
        Meal Summary
      </h3>

      <div className="space-y-3 mb-4">
        {categories.map(({ id, label, icon: Icon }) => {
          const count = categoryCounts[id] || 0;
          return (
            <div key={id} className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-text-secondary">
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </div>
              <span className={`font-medium ${count > 0 ? 'text-text-primary' : 'text-text-tertiary'}`}>
                {count} {count === 1 ? 'recipe' : 'recipes'}
              </span>
            </div>
          );
        })}
      </div>

      <div className="pt-4 border-t border-border-primary">
        <div className="flex items-center justify-between">
          <span className="text-text-primary font-medium">Total Recipes</span>
          <span className="text-xl font-bold text-primary">{totalItems}</span>
        </div>
      </div>

      {totalItems >= 3 && (
        <div className="mt-4 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
          <p className="text-green-500 text-sm">
            ✓ Great! You have meals planned for {
              [
                categoryCounts.breakfast && 'breakfast',
                categoryCounts.lunch && 'lunch',
                categoryCounts.dinner && 'dinner'
              ].filter(Boolean).join(', ')
            }.
          </p>
        </div>
      )}
    </div>
  );
}
