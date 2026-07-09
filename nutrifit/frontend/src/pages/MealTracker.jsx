import React, { useState, useEffect } from 'react';
import api from '../api/client';
import Card, { CardHeader, CardBody } from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import { useToast } from '../context/ToastContext';

export function MealTracker() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showOutsideMeal, setShowOutsideMeal] = useState(false);
  const { addToast } = useToast();

  const [outsideMeal, setOutsideMeal] = useState({
    meal_type: 'Outside',
    recipe_name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: ''
  });

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const res = await api.get('/daily-summary/');
      setSummary(res.data);
    } catch (err) {
      console.error(err);
      addToast('Failed to fetch summary', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOutsideMealSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/meal-logs/', {
        meal_type: outsideMeal.meal_type,
        recipe_name: outsideMeal.recipe_name,
        calories: parseFloat(outsideMeal.calories) || 0,
        protein: parseFloat(outsideMeal.protein) || 0,
        carbs: parseFloat(outsideMeal.carbs) || 0,
        fat: parseFloat(outsideMeal.fat) || 0,
      });
      addToast('Outside meal logged successfully!', 'success');
      setShowOutsideMeal(false);
      setOutsideMeal({ meal_type: 'Outside', recipe_name: '', calories: '', protein: '', carbs: '', fat: '' });
      fetchSummary();
    } catch (err) {
      addToast('Failed to log outside meal', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/meal-logs/${id}/`);
      addToast('Meal removed', 'success');
      fetchSummary();
    } catch (err) {
      addToast('Failed to remove meal', 'error');
    }
  };

  if (loading) return <div className="p-8 text-center text-text-secondary">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Meal Tracker</h1>
          <p className="text-text-secondary mt-2">Track what you eat and see if you hit your daily goals</p>
        </div>
        <Button onClick={() => setShowOutsideMeal(!showOutsideMeal)}>
          {showOutsideMeal ? 'Cancel Log' : 'Log Outside Meal'}
        </Button>
      </div>

      {showOutsideMeal && (
        <Card className="mb-6 border-primary/20">
          <CardHeader>
            <h2 className="text-lg font-semibold">Log an Outside Meal</h2>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleOutsideMealSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Meal Name"
                  required
                  value={outsideMeal.recipe_name}
                  onChange={e => setOutsideMeal({ ...outsideMeal, recipe_name: e.target.value })}
                />
                <Select
                  label="Meal Type"
                  options={[
                    { value: 'Outside', label: 'Outside Meal' },
                    { value: 'Breakfast', label: 'Breakfast' },
                    { value: 'Lunch', label: 'Lunch' },
                    { value: 'Dinner', label: 'Dinner' },
                    { value: 'Snack', label: 'Snack' }
                  ]}
                  value={outsideMeal.meal_type}
                  onChange={e => setOutsideMeal({ ...outsideMeal, meal_type: e.target.value })}
                />
                <Input
                  label="Calories (kcal)"
                  type="number"
                  value={outsideMeal.calories}
                  onChange={e => setOutsideMeal({ ...outsideMeal, calories: e.target.value })}
                />
                <Input
                  label="Protein (g)"
                  type="number"
                  value={outsideMeal.protein}
                  onChange={e => setOutsideMeal({ ...outsideMeal, protein: e.target.value })}
                />
                <Input
                  label="Carbs (g)"
                  type="number"
                  value={outsideMeal.carbs}
                  onChange={e => setOutsideMeal({ ...outsideMeal, carbs: e.target.value })}
                />
                <Input
                  label="Fat (g)"
                  type="number"
                  value={outsideMeal.fat}
                  onChange={e => setOutsideMeal({ ...outsideMeal, fat: e.target.value })}
                />
              </div>
              <Button type="submit">Save Meal</Button>
            </form>
          </CardBody>
        </Card>
      )}

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Today's Macros</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <MacroBar label="Calories" current={summary.consumed.calories} max={summary.target.target_calories} unit="kcal" />
                <MacroBar label="Protein" current={summary.consumed.protein} max={summary.target.target_protein} unit="g" />
                <MacroBar label="Carbs" current={summary.consumed.carbs} max={summary.target.target_carbs} unit="g" />
                <MacroBar label="Fat" current={summary.consumed.fat} max={summary.target.target_fat} unit="g" />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Logged Meals</h2>
            </CardHeader>
            <CardBody>
              {summary.logs.length === 0 ? (
                <p className="text-text-secondary">No meals logged today yet.</p>
              ) : (
                <ul className="space-y-4">
                  {summary.logs.map(log => (
                    <li key={log.id} className="flex flex-col border-b border-border/10 pb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{log.recipe_name}</p>
                          <p className="text-xs text-text-secondary">{log.meal_type} - {log.calories} kcal</p>
                        </div>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(log.id)}>
                          Remove
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}

function MacroBar({ label, current, max, unit }) {
  const percentage = Math.min((current / (max || 1)) * 100, 100);
  const isOver = current > max;
  
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium text-text-primary">{label}</span>
        <span className={`${isOver ? 'text-red-500 font-bold' : 'text-text-secondary'}`}>
          {current.toFixed(1)} / {max?.toFixed(1) || 0} {unit}
        </span>
      </div>
      <div className="h-2 w-full bg-border/20 rounded-full overflow-hidden">
        <div 
          className={`h-full ${isOver ? 'bg-red-500' : 'bg-primary'}`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
      {isOver && (
        <p className="text-xs text-red-500 mt-1">Warning: {label} threshold exceeded!</p>
      )}
    </div>
  );
}
