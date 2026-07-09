/**
 * Health input form for generating recommendations.
 */

import React, { useState, useEffect } from 'react'
import { getDiseases } from '../../api/recommendations'
import Input from '../common/Input'
import Select from '../common/Select'
import Button from '../common/Button'
import Card, { CardBody, CardHeader } from '../common/Card'
import DiseaseSelector from './DiseaseSelector'
import { Sparkles, User, Activity, Heart } from 'lucide-react'

const activityLevels = [
  { value: 'sedentary', label: 'Sedentary (little or no exercise)' },
  { value: 'lightly_active', label: 'Lightly Active (1-3 days/week)' },
  { value: 'moderately_active', label: 'Moderately Active (3-5 days/week)' },
  { value: 'very_active', label: 'Very Active (6-7 days/week)' },
  { value: 'extremely_active', label: 'Extremely Active (physical job)' },
]

const sexOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
]

const dietaryGoals = [
  { value: 'weight_loss', label: 'Weight Loss' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'muscle_gain', label: 'Muscle Gain' },
]

function HealthInputForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    age: '',
    sex: 'male',
    heightCm: '',
    weightKg: '',
    activityLevel: 'moderately_active',
    dietaryGoal: 'maintenance',
    diseaseIds: [],
  })
  const [diseases, setDiseases] = useState([])
  const [diseasesLoading, setDiseasesLoading] = useState(true)
  const [errors, setErrors] = useState({})
  
  useEffect(() => {
    const fetchDiseases = async () => {
      try {
        const data = await getDiseases()
        setDiseases(data) // getDiseases() already returns the array directly
      } catch (error) {
        console.error('Failed to fetch diseases:', error)
      } finally {
        setDiseasesLoading(false)
      }
    }
    fetchDiseases()
  }, [])
  
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    let error = null;
    if (field === 'age') {
      const age = parseInt(value);
      if (!value || isNaN(age) || age < 5 || age > 100) error = 'Age must be between 5 and 100';
    } else if (field === 'heightCm') {
      const height = parseFloat(value);
      if (!value || isNaN(height) || height < 100 || height > 250) error = 'Height must be between 100 and 250 cm';
    } else if (field === 'weightKg') {
      const weight = parseFloat(value);
      if (!value || isNaN(weight) || weight < 20 || weight > 300) error = 'Weight must be between 20 and 300 kg';
    }

    setErrors(prev => {
      const next = { ...prev, [field]: error };
      if (!error) delete next[field];
      return next;
    });
  }
  
  const validate = () => {
    const newErrors = {}
    
    const age = parseInt(formData.age)
    if (!formData.age || age < 5 || age > 100) {
      newErrors.age = 'Age must be between 5 and 100'
    }
    
    const height = parseFloat(formData.heightCm)
    if (!formData.heightCm || height < 100 || height > 250) {
      newErrors.heightCm = 'Height must be between 100 and 250 cm'
    }
    
    const weight = parseFloat(formData.weightKg)
    if (!formData.weightKg || weight < 20 || weight > 300) {
      newErrors.weightKg = 'Weight must be between 20 and 300 kg'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }
  
  const handleSubmit = (e) => {
    e.preventDefault()
    if (validate()) {
      // Get full disease objects for selected IDs
      const selectedDiseases = diseases.filter(d => formData.diseaseIds.includes(d.id))

      onSubmit({
        age: parseInt(formData.age),
        sex: formData.sex,
        heightCm: parseFloat(formData.heightCm),
        weightKg: parseFloat(formData.weightKg),
        activityLevel: formData.activityLevel,
        dietaryGoal: formData.dietaryGoal,
        diseaseIds: formData.diseaseIds,
        selectedDiseases: selectedDiseases // Include full disease data
      })
    }
  }
  
  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
          <User className="w-5 h-5" />
          Your Health Profile
        </h2>
        <p className="text-text-secondary text-sm mt-1">
          Enter your information to get personalized meal recommendations
        </p>
      </CardHeader>
      
      <CardBody>
        {Object.keys(errors).length > 0 && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/50 text-red-500">
            <p className="font-bold mb-1">Please fix the following constraints:</p>
            <ul className="list-disc list-inside text-sm">
              {Object.values(errors).map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Age"
              type="number"
              value={formData.age}
              onChange={(e) => handleChange('age', e.target.value)}
              placeholder="25"
              error={errors.age}
              required
            />
            
            <Select
              label="Sex"
              value={formData.sex}
              onChange={(e) => handleChange('sex', e.target.value)}
              options={sexOptions}
            />
          </div>
          
          {/* Physical Measurements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Height (cm)"
              type="number"
              value={formData.heightCm}
              onChange={(e) => handleChange('heightCm', e.target.value)}
              placeholder="170"
              error={errors.heightCm}
              required
            />
            
            <Input
              label="Weight (kg)"
              type="number"
              value={formData.weightKg}
              onChange={(e) => handleChange('weightKg', e.target.value)}
              placeholder="70"
              error={errors.weightKg}
              required
            />
          </div>
          
          {/* Activity Level */}
          <div className="flex items-start gap-3">
            <Activity className="w-5 h-5 text-text-secondary mt-7" />
            <div className="flex-1">
              <Select
                label="Activity Level"
                value={formData.activityLevel}
                onChange={(e) => handleChange('activityLevel', e.target.value)}
                options={activityLevels}
              />
            </div>
          </div>
          
          {/* Dietary Goal */}
          <Select
            label="Dietary Goal"
            value={formData.dietaryGoal}
            onChange={(e) => handleChange('dietaryGoal', e.target.value)}
            options={dietaryGoals}
          />

          {/* Health Conditions */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Heart className="w-5 h-5 text-text-secondary" />
              <span className="text-sm font-medium text-text-secondary">
                Health Conditions (optional)
              </span>
            </div>
            <DiseaseSelector
              diseases={diseases}
              selectedIds={formData.diseaseIds}
              onChange={(ids) => handleChange('diseaseIds', ids)}
              isLoading={diseasesLoading}
            />
          </div>
          
          {/* Submit */}
          <Button
            type="submit"
            className="w-full"
            size="lg"
            isLoading={isLoading}
          >
            <Sparkles className="w-5 h-5" />
            Get Personalized Recommendations
          </Button>
        </form>
      </CardBody>
    </Card>
  )
}

export default HealthInputForm
