"""WSGI config for NutriFit project."""

import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'nutrifit.settings')
application = get_wsgi_application()
