import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowLeft, Utensils, RefreshCw } from 'lucide-react';
import { useCart } from '../context/CartContext';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import { CartItem } from '../components/cart/CartItem';
import { CartSummary } from '../components/cart/CartSummary';
import { NutritionTotal } from '../components/cart/NutritionTotal';
import { CalorieComparisonChart } from '../components/charts/CalorieComparisonChart';
import { NutrientPieChart } from '../components/charts/NutrientPieChart';

export function Cart() {
  const navigate = useNavigate();
  const { items, loading, totalItems, nutritionTotals, fetchCart, clearCart } = useCart();
  const [userMetrics, setUserMetrics] = useState(null);

  useEffect(() => {
    // Fetch cart items first
    fetchCart();

    // Load metrics from session storage
    const storedMetrics = sessionStorage.getItem('userMetrics');
    if (storedMetrics) {
      try {
        const metrics = JSON.parse(storedMetrics);
        setUserMetrics(metrics);
        console.log('Cart - Loaded userMetrics from storage:', metrics);
      } catch (error) {
        console.error('Error parsing userMetrics:', error);
      }
    } else {
      console.warn('Cart - No userMetrics found in sessionStorage');
    }
  }, [fetchCart]);

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      await clearCart();
    }
  };

  const handleReEnterHealthData = async () => {
    const confirmed = window.confirm(
      'This will clear your cart and take you to re-enter your health data. Continue?'
    );
    if (confirmed) {
      // Clear session storage to reset health data
      sessionStorage.removeItem('healthData');
      sessionStorage.removeItem('userMetrics');
      // Clear the cart
      await clearCart();
      // Navigate to recommendations
      navigate('/recommendations');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <ShoppingCart className="w-16 h-16 text-text-tertiary mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-text-primary mb-2">Your cart is empty</h2>
          <p className="text-text-secondary mb-6">
            Add some recipes from your recommendations to plan your meals.
          </p>
          <Link to="/recommendations">
            <Button className="flex items-center gap-2 mx-auto">
              <Utensils className="w-5 h-5" />
              Browse Recommendations
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <Link
              to="/recommendations"
              className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Recommendations
            </Link>
            <h1 className="text-3xl font-bold text-text-primary">Your Meal Cart</h1>
            <p className="text-text-secondary mt-1">
              {totalItems} {totalItems === 1 ? 'recipe' : 'recipes'} in your cart
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={handleReEnterHealthData}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Re-enter Health Data
            </Button>
            <Button
              variant="ghost"
              onClick={handleClearCart}
              className="flex items-center gap-2 text-red-500 hover:text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className="w-4 h-4" />
              Clear Cart
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>

          {/* Sidebar - Summary & Nutrition */}
          <div className="space-y-6">
            <CartSummary items={items} />
            <NutritionTotal totals={nutritionTotals} userMetrics={userMetrics} />
          </div>
        </div>

        {/* Charts Section */}
        {userMetrics && items.length > 0 && nutritionTotals && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <CalorieComparisonChart userMetrics={userMetrics} nutritionTotals={nutritionTotals} />
            <NutrientPieChart nutritionTotals={nutritionTotals} />
          </div>
        )}
      </div>
    </div>
  );
}
