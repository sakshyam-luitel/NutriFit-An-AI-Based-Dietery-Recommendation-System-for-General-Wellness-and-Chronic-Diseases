"""URL configuration for NutriFit API."""

from django.urls import path
from .views import (
    HealthCheckView,
    GoogleAuthView,
    DiseaseListView, RecommendationsView, RecipeDetailView,
    CartView, CartItemView, GoogleLogin,
    UserHealthProfileView, MealLogListCreateView, MealLogDeleteView, DailySummaryView
)

urlpatterns = [
    path('health/', HealthCheckView.as_view(), name='health'),

    # Google auth (custom - not handled by dj-rest-auth)
    path('auth/google/', GoogleAuthView.as_view(), name='google-auth'),

    # Diseases & Recommendations
    path('diseases/', DiseaseListView.as_view(), name='diseases'),
    path('recommendations/', RecommendationsView.as_view(), name='recommendations'),
    path('recipes/<int:recipe_id>/', RecipeDetailView.as_view(), name='recipe-detail'),

    # Meal Logging
    path('health-profile/', UserHealthProfileView.as_view(), name='health-profile'),
    path('meal-logs/', MealLogListCreateView.as_view(), name='meal-logs'),
    path('meal-logs/<int:pk>/', MealLogDeleteView.as_view(), name='meal-log-delete'),
    path('daily-summary/', DailySummaryView.as_view(), name='daily-summary'),

    # Cart
    path('cart/', CartView.as_view(), name='cart'),
    path('cart/items/<int:item_id>/', CartItemView.as_view(), name='cart-item'),
    path('google/', GoogleLogin.as_view(), name='google_login'),
]
