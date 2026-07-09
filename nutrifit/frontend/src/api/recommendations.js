/**
 * Recommendations API - FIXED VERSION
 *
 * Exports:
 * - getRecommendations
 * - getDiseases
 * - getRecipeById
 * - getRecipe (alias for getRecipeById)
 * - getRecipeDetail (alias for getRecipeById)
 */

import apiClient from './client';

export async function getRecommendations(healthData) {
  try {
    // Validate and sanitize input
    const sanitizedData = {
      age: parseInt(healthData.age) || 30,
      sex: healthData.sex || 'male',
      height_cm: parseFloat(healthData.height_cm) || 170,
      weight_kg: parseFloat(healthData.weight_kg) || 70,
      activity_level: healthData.activity_level || 'moderately_active',
      dietary_goal: healthData.dietary_goal || 'maintenance',
      disease_ids: Array.isArray(healthData.disease_ids)
        ? healthData.disease_ids.map(id => parseInt(id)).filter(id => !isNaN(id))
        : [],
    };

    const data = await apiClient.post('/recommendations/', sanitizedData);
    
    // Ensure the response has expected structure
    return {
      computed_metrics: data.computed_metrics || {
        bmi: 0,
        bmi_category: 'unknown',
        bmr_kcal: 0,
        tdee_kcal: 0,
      },
      recommendations: {
        breakfast: Array.isArray(data.recommendations?.breakfast) 
          ? data.recommendations.breakfast 
          : [],
        lunch: Array.isArray(data.recommendations?.lunch) 
          ? data.recommendations.lunch 
          : [],
        dinner: Array.isArray(data.recommendations?.dinner) 
          ? data.recommendations.dinner 
          : [],
      },
      request_id: data.request_id || null,
      generated_at: data.generated_at || new Date().toISOString(),
    };
  } catch (error) {
    console.error('Get recommendations error:', error);
    throw error;
  }
}

export async function getDiseases() {
  try {
    const data = await apiClient.get('/diseases/');
    // Handle both { diseases: [...] } and direct array response
    return data.diseases || data || [];
  } catch (error) {
    console.error('Get diseases error:', error);
    throw error;
  }
}

export async function getRecipeById(recipeId) {
  try {
    return await apiClient.get(`/recipes/${recipeId}/`);
  } catch (error) {
    console.error('Get recipe error:', error);
    throw error;
  }
}

// Alias for backward compatibility with RecipeDetail.jsx
export const getRecipe = getRecipeById;

// Alias for RecipeDetailModal
export const getRecipeDetail = getRecipeById;
