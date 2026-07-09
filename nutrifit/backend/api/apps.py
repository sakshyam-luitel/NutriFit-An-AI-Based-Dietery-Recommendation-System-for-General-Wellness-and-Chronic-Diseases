"""Django app configuration for NutriFit API."""

from django.apps import AppConfig


class ApiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'
    
    def ready(self):
        """Initialize ML inference engine on app startup."""
        from ml_engine.inference import inference_engine
        inference_engine.initialize()
