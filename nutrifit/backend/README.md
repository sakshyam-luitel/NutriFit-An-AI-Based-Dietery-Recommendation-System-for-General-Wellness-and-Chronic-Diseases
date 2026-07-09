# NutriFit Backend

Django REST API for the NutriFit diet recommendation system.

## Quick Start with Docker

```bash
# Build and run
docker-compose up --build

# API will be available at:
# http://localhost:8000/api/
# http://localhost:8000/admin/
```

## Local Development

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Load disease data
python manage.py load_diseases

# Create superuser for admin
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

## API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/health/` | GET | No | Health check |
| `/api/auth/register/` | POST | No | User registration |
| `/api/auth/login/` | POST | No | User login |
| `/api/auth/refresh/` | POST | No | Refresh JWT token |
| `/api/auth/profile/` | GET | Yes | Get user profile |
| `/api/diseases/` | GET | No | List all diseases |
| `/api/recommendations/` | POST | No | Get diet recommendations |
| `/api/recipes/<id>/` | GET | No | Get recipe details |
| `/api/cart/` | GET/POST/DELETE | Yes | Manage cart |
| `/api/cart/items/<id>/` | PATCH/DELETE | Yes | Manage cart items |

## Example: Get Recommendations

```bash
curl -X POST http://localhost:8000/api/recommendations/ \
  -H "Content-Type: application/json" \
  -d '{
    "age": 30,
    "sex": "male",
    "height_cm": 175,
    "weight_kg": 70,
    "activity_level": "moderately_active",
    "disease_ids": [1, 2]
  }'
```

## Example: Register User

```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "securepassword123"
  }'
```

## Features

- 120 diseases with nutrient influence profiles
- BMI, BMR, TDEE calculations
- Disease-aware recipe recommendations
- 135 sample recipes (Nepali & Western cuisine)
- JWT authentication
- Google OAuth support
- Shopping cart functionality
- Django Admin panel
