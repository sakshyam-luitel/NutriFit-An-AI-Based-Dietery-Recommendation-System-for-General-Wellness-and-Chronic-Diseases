# NutriFit

NutriFit is a full-stack diet recommendation system that combines health profile inputs, disease-aware nutrition constraints, and recipe ranking to generate personalized meal suggestions.

The project includes:
- A Django REST backend for authentication, health profile, recommendations, and cart features
- A React + Vite frontend for user interaction and visualization
- An ML inference engine with XGBoost support and a rule-based fallback
- Dataset and model artifacts for disease influence and meal suitability logic

## Project Structure

```text
nutrifit/
  backend/                Django API + ML inference integration
  frontend/               React app (Vite)
  diseases.csv            Root-level disease data source
  users_3000.csv          Sample user dataset
  ml_pipeline/            Training notebook
  modelsv2/               Model artifacts (alternate set)
```

## Tech Stack

Backend:
- Python
- Django 4
- Django REST Framework
- JWT auth via dj-rest-auth + simplejwt
- SQLite (default local database)

Frontend:
- React 18
- Vite 5
- Tailwind CSS
- Recharts

ML:
- NumPy
- XGBoost (optional, fallback available if missing)

## Prerequisites

- Python 3.10+ (3.11 recommended)
- Node.js 18+ and npm
- Git

## Quick Start

Run backend and frontend in separate terminals.

### 1. Backend Setup

From the project root:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py load_diseases
python manage.py runserver
```

Backend runs at:
- http://127.0.0.1:8000
- API base: http://127.0.0.1:8000/api

Notes:
- The default SQLite DB is stored at backend/data/db.sqlite3.
- Disease CSV defaults to backend/data/diseases.csv unless overridden.

### 2. Frontend Setup

In a new terminal from project root:

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at:
- http://localhost:5173 (default Vite port)

The frontend API client defaults to:
- http://127.0.0.1:8000/api

If needed, set a custom API URL by creating frontend/.env with:

```bash
VITE_API_URL=http://127.0.0.1:8000/api
```

## Core API Endpoints

Authentication:
- POST /api/auth/login/
- POST /api/auth/logout/
- POST /api/auth/token/refresh/
- POST /api/auth/registration/
- POST /api/auth/google/

Health and recommendations:
- GET /api/health/
- GET /api/diseases/
- POST /api/recommendations/
- GET /api/recipes/<recipe_id>/

User tracking:
- GET or PUT /api/health-profile/
- GET or POST /api/meal-logs/
- DELETE /api/meal-logs/<id>/
- GET /api/daily-summary/

Cart:
- GET or POST or DELETE /api/cart/
- PATCH or DELETE /api/cart/items/<item_id>/

## ML and Data Pipeline

Inference behavior:
- Uses backend/data/recipes.db if available (preferred)
- Falls back to backend/data/recipes.json
- Loads model files from backend/ml_engine/models/

If model files are present and xgboost is installed:
- nutrifit_xgboost_model.json
- feature_names.json

The engine applies:
- BMI/BMR/TDEE computations
- Disease influence aggregation
- Meal-type allocation (breakfast/lunch/dinner)
- Constraint-based filtering and recipe ranking

### Optional: Build Recipes SQLite Database

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python ml_engine/load_recipes_to_db.py --csv data/recipes.csv --db data/recipes.db
```

## Configuration

The backend reads environment variables for key settings:
- DJANGO_SECRET_KEY
- DEBUG
- ALLOWED_HOSTS
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET

Examples (PowerShell):

```powershell
$env:DEBUG = "True"
$env:ALLOWED_HOSTS = "localhost,127.0.0.1"
python manage.py runserver
```

## Useful Development Commands

Backend:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py shell
```

Frontend:

```powershell
cd frontend
npm run dev
npm run build
npm run preview
```

## Troubleshooting

1. Backend import or package errors
- Ensure virtual environment is activated.
- Re-run pip install -r requirements.txt.

2. Frontend cannot reach API
- Confirm backend is running on port 8000.
- Confirm VITE_API_URL points to the correct /api base.

3. Token refresh issues
- Clear localStorage tokens in browser and login again.

4. No recommendation results
- Ensure diseases are loaded (python manage.py load_diseases).
- Confirm recipes source exists (data/recipes.db or data/recipes.json).

5. XGBoost unavailable
- The system still works with rule-based scoring.
- Install xgboost if ML scoring is required.

## Notes on Existing Documentation

Additional docs in this repository:
- backend/README.md
- backend/README_SCRIPTS.md
- backend/ml_engine/models/README.md
- frontend/nutrifit-fixes/README.md

