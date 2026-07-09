# NutriFit Backend Scripts

This document describes all utility scripts for the NutriFit backend.

## Scripts Overview

### 1. populate_diseases.py
**Purpose**: Populate the database with health conditions/diseases and their nutritional influence profiles.

**Usage**:
```bash
python populate_diseases.py
```

**What it does**:
- Creates 22 common health conditions across 8 categories:
  - Metabolic (Diabetes, Obesity, etc.)
  - Cardiovascular (Hypertension, High Cholesterol, etc.)
  - Kidney (Chronic Kidney Disease, Kidney Stones)
  - Digestive (IBS, Celiac Disease, GERD, etc.)
  - Liver (Fatty Liver, Cirrhosis)
  - Bone (Osteoporosis)
  - Endocrine (Hypothyroidism, Hyperthyroidism)
  - Blood (Iron Deficiency Anemia)
  - Autoimmune (Rheumatoid Arthritis)

**Output**:
- Diseases populated in the database
- Summary of diseases by category

---

### 2. fix_meal_types.py
**Purpose**: Assign meal_type (breakfast/lunch/dinner) to all recipes in the database.

**Usage**:
```bash
python fix_meal_types.py
```

**What it does**:
- Analyzes recipe names and descriptions
- Classifies recipes into breakfast, lunch, or dinner categories
- Updates recipes.json with meal_type field
- Creates a backup before making changes

**Classification Logic**:
- **Breakfast**: Omelette, pancakes, oatmeal, cereals, etc.
- **Dinner**: Steak, roast, grilled items, baked dishes
- **Lunch**: Everything else (default)

---

### 3. scrape_recipe_images.py
**Purpose**: Scrape high-quality food images for recipes using BeautifulSoup.

**Dependencies**:
```bash
pip install beautifulsoup4 requests Pillow
```

**Usage**:
```bash
# Full scraping (with confirmation prompt)
python scrape_recipe_images.py

# Test mode for a single recipe
python scrape_recipe_images.py --test "Dal Bhat"
```

**Features**:
- Searches multiple image sources:
  1. Unsplash (highest quality)
  2. Pexels (good quality)
  3. Google Images (fallback)
- Downloads and optimizes images (800x600, JPEG, 85% quality)
- Saves images to `static/images/recipes/`
- Updates recipes.json with image URLs
- Rate limiting to respect server bandwidth
- Creates backup before making changes

**⚠️ Important Notes**:
- For production use, consider using official APIs:
  - [Unsplash API](https://unsplash.com/developers)
  - [Pexels API](https://www.pexels.com/api/)
  - [Google Custom Search API](https://developers.google.com/custom-search)
- Ensure you have permission to use scraped images
- Add proper attribution as required by image sources

---

### 4. train_model.py
**Purpose**: Train an XGBoost machine learning model for meal suitability prediction.

**Dependencies**:
```bash
pip install xgboost scikit-learn pandas numpy
```

**Usage**:
```bash
python train_model.py
```

**What it does**:
- Generates 5,000 synthetic training samples
- Trains an XGBoost regression model
- Evaluates model performance (RMSE, R² score)
- Shows feature importance analysis
- Saves trained model to `ml_engine/models/`

**Model Output**:
- `nutrifit_xgboost_model.json` - Trained XGBoost model
- `feature_names.json` - Feature column names
- `training_sample.json` - Sample training data for reference

**Model Features** (35 features):
- User demographics (age, sex, height, weight, BMI, BMR, TDEE)
- Activity level (5 categories)
- Meal type (breakfast/lunch/dinner)
- Recipe nutrition (8 nutrients)
- Disease influences (8 nutrients)

**Performance Metrics**:
- Typical RMSE: ~0.05-0.10
- Typical R²: ~0.85-0.95

---

### 5. check_diseases.py
**Purpose**: Quick script to check diseases in the database.

**Usage**:
```bash
python check_diseases.py
```

**Output**:
- Total number of diseases
- List of first 10 diseases with their categories

---

## Meal Prediction Model (ml_engine/meal_predictor.py)

### Overview
The `MealPredictor` class provides multiple prediction capabilities:

1. **Meal Suitability Scoring**
   - Predicts how suitable a recipe is for a user
   - Uses XGBoost model (if trained) or rule-based fallback
   - Considers user profile, diseases, and nutritional needs

2. **Meal Type Classification**
   - Classifies recipes into breakfast/lunch/dinner
   - Uses keyword matching and calorie heuristics

3. **Nutrition Prediction from Images** (placeholder)
   - Requires trained CNN model
   - Predicts nutritional content from meal photos

### Usage Example

```python
from ml_engine.meal_predictor import meal_predictor

# Initialize (loads XGBoost model if available)
meal_predictor.load_model('xgboost')

# Predict meal suitability
score = meal_predictor.predict_meal_suitability(
    recipe=recipe_dict,
    user_profile={
        'age': 30,
        'sex': 'male',
        'bmi': 24.5,
        'tdee': 2200,
        'bmi_category': 'normal',
        'n_diseases': 1
    },
    disease_influences={
        'calories': -0.2,
        'fat': -0.1,
        'sugar': -0.5,
        # ... other nutrients
    },
    meal_type='lunch'
)
print(f"Suitability Score: {score}")  # 0.0 to 1.0
```

---

## Inference Engine Updates

### Meal Type Filtering
The inference engine now filters recipes by meal type:

```python
# From ml_engine/inference.py
for meal_type in ['breakfast', 'lunch', 'dinner']:
    # Filter recipes by meal type
    meal_recipes = [r for r in self.recipes if r.get('meal_type') == meal_type]

    # Score and rank recipes
    scored_recipes = []
    for recipe in meal_recipes:
        score = compute_score(recipe, user_profile, disease_influences, meal_type)
        scored_recipes.append({**recipe, 'suitability_score': score})

    scored_recipes.sort(key=lambda x: x['suitability_score'], reverse=True)
    recommendations[meal_type] = scored_recipes[:top_n]
```

---

## Running Everything

### Step 1: Populate Diseases
```bash
cd backend
python populate_diseases.py
```

### Step 2: Fix Meal Types
```bash
python fix_meal_types.py
```

### Step 3: (Optional) Scrape Images
```bash
# Install dependencies first
pip install beautifulsoup4 requests Pillow

# Run scraper
python scrape_recipe_images.py
```

### Step 4: (Optional) Train ML Model
```bash
# Install dependencies first
pip install xgboost scikit-learn pandas numpy

# Train model
python train_model.py
```

### Step 5: Restart Django Server
```bash
python manage.py runserver
```

---

## Troubleshooting

### Issue: XGBoost not installed
```bash
pip install xgboost
```

### Issue: Image scraping fails
- Check internet connection
- Verify requests library is installed: `pip install requests beautifulsoup4`
- Some websites may block automated requests
- Consider using official APIs instead

### Issue: Disease population fails
- Ensure database migrations are up to date: `python manage.py migrate`
- Check database connection settings in `settings.py`

### Issue: Meal types not showing distinct meals
- Ensure `fix_meal_types.py` has been run
- Restart Django server to reload recipes
- Check `data/recipes.json` to verify meal_type field exists

---

## Data Files

### data/recipes.json
Contains all recipe data including:
- Recipe details (name, description, cuisine_type)
- Nutritional information
- **meal_type** (breakfast/lunch/dinner) - Added by fix_meal_types.py
- **image_url** - Added by scrape_recipe_images.py
- Ingredients and instructions

### data/recipes_backup.json
Backup created before fixing meal types

### data/recipes_before_images.json
Backup created before adding image URLs

---

## Next Steps

1. **Improve Image Quality**
   - Use official APIs (Unsplash, Pexels) with proper attribution
   - Take custom photos of actual dishes
   - Use AI-generated food images

2. **Enhance ML Model**
   - Collect real user feedback data
   - Retrain model with actual user preferences
   - Add more features (cuisine preferences, allergies, etc.)
   - Implement image-based nutrition prediction

3. **Add More Recipes**
   - Expand recipe database
   - Include diverse cuisines
   - Add vegetarian/vegan options
   - Include regional specialties

4. **Improve Recommendations**
   - Add collaborative filtering
   - Include user rating system
   - Consider seasonal ingredients
   - Add grocery list integration

---

## API Endpoints

### Get Diseases
```http
GET /api/diseases/
```
Returns list of all diseases with influence profiles

### Get Recommendations
```http
POST /api/recommendations/
Content-Type: application/json

{
  "age": 30,
  "sex": "male",
  "height_cm": 175,
  "weight_kg": 75,
  "activity_level": "moderately_active",
  "disease_ids": [1, 5]
}
```
Returns personalized meal recommendations for breakfast, lunch, and dinner

### Get Recipe Details
```http
GET /api/recipes/{recipe_id}/
```
Returns detailed information about a specific recipe

---

## License & Attribution

### Code
- NutriFit backend code is proprietary

### Images
- Ensure proper attribution for scraped images
- Follow licensing requirements from image sources
- Consider using Creative Commons licensed images

### Nutritional Data
- Recipe nutritional information should be verified
- Consider consulting with nutritionists for accuracy

---

## Support

For issues or questions:
1. Check this documentation
2. Review Django logs: `python manage.py runserver`
3. Check browser console for frontend errors
4. Verify database state: `python manage.py dbshell`

---

## Version History

### v1.0.0 (Current)
- Disease population script
- Meal type classification
- Image scraping capability
- XGBoost model training
- Rule-based recommendation fallback
- Meal type filtering in recommendations
