import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Settings, AlertCircle, RotateCcw } from 'lucide-react';
import { getRecommendations } from '../api/recommendations';
import  Button  from '../components/common/Button';
import  Spinner  from '../components/common/Spinner';
import  {MealCategoryTabs}  from '../components/recommendations/MealCategoryTabs';
import  {RecommendationGrid}  from '../components/recommendations/RecommendationGrid';
import  HealthInputForm from '../components/health/HealthInputForm';
import  {UserMetrics}  from '../components/recommendations/UserMetrics';
import { useToast } from '../context/ToastContext';
import { useCart } from '../context/CartContext';

export function Recommendations() {
  const navigate = useNavigate();
  const { error: showError, success: showSuccess } = useToast();
  const { clearCart } = useCart();

  const [loading, setLoading] = useState(true);
  const [isRestoringFromStorage, setIsRestoringFromStorage] = useState(true);
  const [recommendations, setRecommendations] = useState(null);
  const [activeCategory, setActiveCategory] = useState('breakfast');
  const [showHealthForm, setShowHealthForm] = useState(false);
  const [healthData, setHealthData] = useState(null);
  const [userMetrics, setUserMetrics] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('Recommendations - Component mounted, checking sessionStorage');

    // Try to restore all data from session storage
    const storedRecommendations = sessionStorage.getItem('recommendations');
    const storedMetrics = sessionStorage.getItem('userMetrics');
    const storedData = sessionStorage.getItem('healthData');

    console.log('Recommendations - sessionStorage contents:', {
      hasRecommendations: !!storedRecommendations,
      hasMetrics: !!storedMetrics,
      hasData: !!storedData,
    });

    // If we have recommendations cached, restore everything immediately
    if (storedRecommendations && storedMetrics && storedData) {
      try {
        const parsedRecs = JSON.parse(storedRecommendations);
        const parsedMetrics = JSON.parse(storedMetrics);
        const parsedData = JSON.parse(storedData);

        console.log('Recommendations - Successfully parsed all data from sessionStorage');
        console.log('Recommendations - Parsed data check:', {
          recsCount: parsedRecs?.breakfast?.length || 0,
          metricsHasTdee: !!parsedMetrics?.tdee_kcal,
          dataHasAge: !!parsedData?.age
        });

        setRecommendations(parsedRecs);
        setUserMetrics(parsedMetrics);
        setHealthData(parsedData);
        setShowHealthForm(false);
        setLoading(false);
        setIsRestoringFromStorage(false);
        console.log('Recommendations - State updated from sessionStorage, returning');
        return;
      } catch (e) {
        console.error('Recommendations - Error parsing cached data:', e);
        sessionStorage.removeItem('healthData');
        sessionStorage.removeItem('userMetrics');
        sessionStorage.removeItem('recommendations');
      }
    }

    // If we have health data but no recommendations, fetch recommendations
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData);
        console.log('Recommendations - Found health data, fetching fresh recommendations');
        setHealthData(parsedData);
        // Fetch and wait for recommendations - isRestoringFromStorage will be set to false in fetchRecommendations
        fetchRecommendations(parsedData);
        return;
      } catch (e) {
        console.error('Recommendations - Error parsing health data:', e);
        sessionStorage.removeItem('healthData');
      }
    }

    // No data in session storage, show health form to start fresh
    console.log('Recommendations - No data found, showing health form');
    setShowHealthForm(true);
    setLoading(false);
    setIsRestoringFromStorage(false);
  }, []);

  const fetchRecommendations = async (data) => {
    console.log('Recommendations - Starting fetchRecommendations');
    setLoading(true);
    setShowHealthForm(false);  // Ensure form is hidden while fetching
    setError(null);
    try {
      const response = await getRecommendations(data);
      console.log('Recommendations - API response received');
      setRecommendations(response.recommendations);

      // Store user metrics for cart comparison
      const metrics = response.computed_metrics || response.user_metrics;
      setUserMetrics(metrics);

      // Save to session storage for cart page
      sessionStorage.setItem('userMetrics', JSON.stringify(metrics));
      sessionStorage.setItem('recommendations', JSON.stringify(response.recommendations));
      sessionStorage.setItem('healthData', JSON.stringify({
        ...data,
        selectedDiseases: data.selectedDiseases || []
      }));

      console.log('Recommendations - Saved data to sessionStorage:', {
        hasMetrics: !!metrics,
        hasRecs: !!response.recommendations,
        hasBothInStorage: !!sessionStorage.getItem('userMetrics') && !!sessionStorage.getItem('recommendations')
      });
    } catch (err) {
      console.error('Recommendations - Error fetching:', err);
      setError(err.message || 'Failed to fetch recommendations');
      showError('Failed to fetch recommendations');
    } finally {
      console.log('Recommendations - fetchRecommendations finally block');
      setLoading(false);
      setIsRestoringFromStorage(false);
    }
  };

  const handleHealthSubmit = (data) => {
    console.log('Recommendations - Health data submitted:', data);

    // Store health data with disease information
    const enrichedData = {
      age: data.age,
      sex: data.sex,
      height_cm: data.heightCm,
      weight_kg: data.weightKg,
      activity_level: data.activityLevel,
      dietary_goal: data.dietaryGoal || 'maintenance',
      disease_ids: data.diseaseIds,
      selectedDiseases: data.selectedDiseases || [] // Include disease details for comparison
    };

    sessionStorage.setItem('healthData', JSON.stringify(enrichedData));
    console.log('Recommendations - Stored health data in sessionStorage');
    setHealthData(enrichedData);
    setShowHealthForm(false);
    fetchRecommendations(enrichedData);
  };

  const handleRefresh = () => {
    if (healthData) {
      fetchRecommendations(healthData);
    }
  };

  const handleNewSearch = async () => {
    const confirmed = window.confirm(
      'Start a new search? This will clear your current recommendations and cart.'
    );

    if (confirmed) {
      // Clear session storage completely
      sessionStorage.removeItem('healthData');
      sessionStorage.removeItem('userMetrics');
      sessionStorage.removeItem('recommendations');

      // Clear cart
      await clearCart();

      // Reset state
      setHealthData(null);
      setUserMetrics(null);
      setRecommendations(null);
      setShowHealthForm(true);
      setError(null);

      showSuccess('Starting fresh! Enter your health profile.');
    }
  };

  // Debug: Log on every render to understand what's happening
  const debugMessage = `Render - loading:${loading} isRestoring:${isRestoringFromStorage} showForm:${showHealthForm} hasHealthData:${!!healthData} hasRecs:${!!recommendations}`;
  console.log(debugMessage);

  // Double-check sessionStorage is still intact
  const storageCheck = {
    hasRecs: !!sessionStorage.getItem('recommendations'),
    hasMetrics: !!sessionStorage.getItem('userMetrics'),
    hasData: !!sessionStorage.getItem('healthData')
  };
  console.log('Recommendations - sessionStorage CHECK on render:', storageCheck);

  if (loading || isRestoringFromStorage) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-text-secondary">Analyzing your profile and finding the best recipes...</p>
        </div>
      </div>
    );
  }

  if (showHealthForm || !healthData) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-background-elevated rounded-xl max-w-2xl w-full p-6">
          <h2 className="text-2xl font-bold text-text-primary mb-2">Enter Your Health Profile</h2>
          <p className="text-text-secondary mb-6">
            We need some information to personalize your recommendations.
          </p>
          <HealthInputForm onSubmit={handleHealthSubmit} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-background-elevated rounded-xl max-w-md w-full p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-text-primary mb-2">Something went wrong</h2>
          <p className="text-text-secondary mb-6">{error}</p>
          <div className="flex gap-4 justify-center">
            <Button onClick={handleRefresh}>Try Again</Button>
            <Button variant="secondary" onClick={() => setShowHealthForm(true)}>
              Update Profile
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-primary">Your Recommendations</h1>
            <p className="text-text-secondary mt-1">
              Personalized recipes based on your health profile
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={handleRefresh}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button
              variant="ghost"
              onClick={() => setShowHealthForm(true)}
              className="flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Re-enter Health Data
            </Button>
            <Button
              variant="outline"
              onClick={handleNewSearch}
              className="flex items-center gap-2 border border-border-primary hover:bg-background-secondary"
            >
              <RotateCcw className="w-4 h-4" />
              New Search
            </Button>
          </div>
        </div>

        {/* User Metrics Summary */}
        {userMetrics && <UserMetrics metrics={userMetrics} className="mb-8" />}

        {/* Meal Category Tabs */}
        <MealCategoryTabs
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          recommendations={recommendations}
        />

        {/* Recipe Grid */}
        <RecommendationGrid
          recipes={recommendations?.[activeCategory] || []}
          category={activeCategory}
        />
      </div>

      {/* Health Form Modal */}
      {showHealthForm && healthData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="bg-background-elevated rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-text-primary">Update Health Profile</h2>
                <button
                  onClick={() => setShowHealthForm(false)}
                  className="text-text-tertiary hover:text-text-primary"
                >
                  ✕
                </button>
              </div>
              <HealthInputForm 
                onSubmit={handleHealthSubmit} 
                initialData={healthData}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
