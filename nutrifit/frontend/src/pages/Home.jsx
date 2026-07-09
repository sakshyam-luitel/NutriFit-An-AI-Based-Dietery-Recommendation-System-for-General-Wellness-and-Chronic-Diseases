import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Utensils, Heart, Activity, ChefHat, Sparkles, ArrowRight } from 'lucide-react';
import Button from '../components/common/Button';
import HealthInputForm from '../components/health/HealthInputForm';

export function Home() {
  const navigate = useNavigate();
  const [showHealthForm, setShowHealthForm] = useState(false);

  const handleHealthSubmit = (healthData) => {
    // Store health data in sessionStorage for the recommendations page
    sessionStorage.setItem('healthData', JSON.stringify(healthData));
    navigate('/recommendations');
  };

  const features = [
    {
      icon: Heart,
      title: 'Disease-Aware Recommendations',
      description: 'Our ML model considers 100+ health conditions to personalize your meal suggestions with soft nutritional constraints.'
    },
    {
      icon: Activity,
      title: 'Metabolic Optimization',
      description: 'Recipes are scored based on your BMI, BMR, and TDEE for optimal caloric and macro distribution.'
    },
    {
      icon: ChefHat,
      title: 'Nepali & Western Cuisine',
      description: 'Enjoy a diverse mix of traditional Nepali dishes and Western favorites, all nutritionally optimized.'
    },
    {
      icon: Sparkles,
      title: 'Privacy First',
      description: 'Your health data is never stored. All calculations happen in-memory during your session.'
    }
  ];

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Utensils className="w-12 h-12 text-primary" />
              <h1 className="text-5xl font-bold text-text-primary">NutriFit</h1>
            </div>
            <p className="text-xl text-text-secondary mb-8">
              ML-powered diet recommendations tailored to your health profile. 
              Get personalized breakfast, lunch, and dinner suggestions optimized 
              for your metabolic needs and health conditions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => setShowHealthForm(true)}
                className="group"
              >
                Get Recommendations
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-background-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-text-primary text-center mb-12">
            How NutriFit Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-background-elevated p-6 rounded-xl border border-border-primary hover:border-primary/50 transition-colors"
              >
                <feature.icon className="w-10 h-10 text-primary mb-4" />
                <h3 className="text-xl font-semibold text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-text-secondary">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-text-primary text-center mb-12">
            Three Simple Steps
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Enter Health Info', desc: 'Provide your age, height, weight, activity level, and any health conditions.' },
              { step: '2', title: 'Get Recommendations', desc: 'Our XGBoost model scores recipes based on your metabolic profile and health needs.' },
              { step: '3', title: 'Plan Your Meals', desc: 'Add recipes to your cart and track daily nutrition totals.' }
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/20 text-primary text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-text-primary mb-2">{item.title}</h3>
                <p className="text-text-secondary">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Button size="lg" onClick={() => setShowHealthForm(true)}>
              Start Now
            </Button>
          </div>
        </div>
      </section>

      {/* Health Form Modal */}
      {showHealthForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="bg-background-elevated rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-text-primary">Your Health Profile</h2>
                <button
                  onClick={() => setShowHealthForm(false)}
                  className="text-text-tertiary hover:text-text-primary"
                >
                  ✕
                </button>
              </div>
              <HealthInputForm onSubmit={handleHealthSubmit} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
