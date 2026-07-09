# NutriFit Trained Model Files

Place your trained model files here after training in Google Colab.

## Required Files

After running the training notebook, download and place these files:

```
ml_engine/models/
├── nutrifit_xgboost_model.json   ← Trained XGBoost model
├── feature_names.json             ← Feature column names
└── README.md                      ← This file
```

## How to Get These Files

1. Open `NutriFit_Recommendation_System.ipynb` in Google Colab
2. Upload your datasets:
   - `recipes.csv`
   - `diseases.csv`
   - `users_3000.csv`
3. Run all cells
4. Download `nutrifit_model.zip` when prompted
5. Extract and copy files here

## File Descriptions

### nutrifit_xgboost_model.json
The trained XGBoost model in JSON format. This is the main model file.

### feature_names.json
A JSON array of feature column names in the exact order the model expects.
Example:
```json
[
  "age",
  "sex_male",
  "height_cm",
  "weight_kg",
  "bmi",
  ...
]
```

## Fallback Behavior

If these files are not present, the backend will automatically use
**rule-based scoring** which works without any training. The rule-based
system uses the disease nutrient constraints directly from the database.

## Verifying Model Loading

Check the backend logs on startup:
```
INFO: Loaded XGBoost model from ml_engine/models/nutrifit_xgboost_model.json
```

Or if model is not found:
```
INFO: No trained model found. Using rule-based scoring.
```

## Requirements

To use the ML model, install XGBoost:
```bash
pip install xgboost
```

This is optional - the backend works without it using rule-based scoring.
