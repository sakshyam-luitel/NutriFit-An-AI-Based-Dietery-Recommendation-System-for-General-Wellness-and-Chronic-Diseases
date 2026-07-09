"""
Meal Prediction Model
Predicts meal suitability and nutritional recommendations using ML or rule-based approaches.

This can be extended with:
1. XGBoost model for suitability scoring
2. CNN model for image-based meal recognition
3. Nutritional content prediction from images
"""

import json
import logging
import numpy as np
from pathlib import Path
from typing import Dict, List, Optional, Tuple

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = Path(__file__).resolve().parent / 'models'


class MealPredictor:
    """
    Meal prediction model with multiple prediction capabilities:
    - Meal suitability scoring
    - Nutritional content prediction
    - Meal type classification
    - Portion size recommendations
    """

    def __init__(self):
        self.model_type = 'rule_based'  # or 'xgboost', 'neural_network'
        self.model = None
        self.scaler = None
        self.feature_names = None

    def load_model(self, model_type='xgboost'):
        """Load a trained model."""
        try:
            if model_type == 'xgboost':
                import xgboost as xgb

                model_path = MODELS_DIR / 'nutrifit_xgboost_model.json'
                if model_path.exists():
                    self.model = xgb.XGBRegressor()
                    self.model.load_model(str(model_path))
                    self.model_type = 'xgboost'

                    # Load feature names
                    features_path = MODELS_DIR / 'feature_names.json'
                    if features_path.exists():
                        with open(features_path, 'r') as f:
                            self.feature_names = json.load(f)

                    logger.info("XGBoost model loaded successfully")
                    return True
                else:
                    logger.warning(f"Model file not found: {model_path}")
                    return False

            elif model_type == 'tensorflow':
                # Placeholder for TensorFlow/Keras model
                import tensorflow as tf

                model_path = MODELS_DIR / 'meal_classifier.h5'
                if model_path.exists():
                    self.model = tf.keras.models.load_model(str(model_path))
                    self.model_type = 'tensorflow'
                    logger.info("TensorFlow model loaded successfully")
                    return True

        except ImportError as e:
            logger.error(f"Required package not installed: {e}")
            return False
        except Exception as e:
            logger.error(f"Failed to load model: {e}")
            return False

        return False

    def predict_meal_suitability(
        self,
        recipe: Dict,
        user_profile: Dict,
        disease_influences: Dict,
        meal_type: str
    ) -> float:
        """
        Predict meal suitability score for a user.

        Args:
            recipe: Recipe data with nutrition info
            user_profile: User health metrics (age, sex, BMI, TDEE, etc.)
            disease_influences: Disease-based nutritional adjustments
            meal_type: 'breakfast', 'lunch', or 'dinner'

        Returns:
            Suitability score (0.0 to 1.0)
        """
        if self.model_type == 'xgboost' and self.model:
            return self._predict_ml(recipe, user_profile, disease_influences, meal_type)
        else:
            return self._predict_rule_based(recipe, user_profile, disease_influences, meal_type)

    def _predict_ml(
        self,
        recipe: Dict,
        user_profile: Dict,
        disease_influences: Dict,
        meal_type: str
    ) -> float:
        """ML-based prediction using trained model."""
        try:
            # Extract features
            features = self._extract_features(recipe, user_profile, disease_influences, meal_type)

            # Create feature vector
            X = np.array([features[col] for col in self.feature_names]).reshape(1, -1)

            # Predict
            score = self.model.predict(X)[0]

            # Normalize to 0-1 range
            score = max(0.0, min(1.0, float(score)))

            return score

        except Exception as e:
            logger.error(f"ML prediction failed: {e}")
            # Fallback to rule-based
            return self._predict_rule_based(recipe, user_profile, disease_influences, meal_type)

    def _predict_rule_based(
        self,
        recipe: Dict,
        user_profile: Dict,
        disease_influences: Dict,
        meal_type: str
    ) -> float:
        """Rule-based prediction using nutritional guidelines."""

        MEAL_ALLOCATION = {
            'breakfast': 0.25,
            'lunch': 0.50,
            'dinner': 0.25
        }

        nutrition = recipe.get('nutrition', {})
        meal_alloc = MEAL_ALLOCATION.get(meal_type, 0.33)
        tdee = user_profile.get('tdee', 2000)
        bmi_category = user_profile.get('bmi_category', 'normal')

        target_cal = tdee * meal_alloc

        # Extract nutritional values
        recipe_cal = nutrition.get('calories', 0)
        recipe_protein = nutrition.get('protein_g', 0)
        recipe_carbs = nutrition.get('carbohydrates_g', 0)
        recipe_fat = nutrition.get('fat_g', 0)
        recipe_fiber = nutrition.get('fiber_g', 0)
        recipe_sugar = nutrition.get('sugar_g', 0)
        recipe_sodium = nutrition.get('sodium_mg', 0)
        recipe_satfat = nutrition.get('saturated_fat_g', 0)

        # 1. Calorie Score (35%)
        if target_cal > 0:
            cal_diff = abs(recipe_cal - target_cal)
            cal_score = np.exp(-(cal_diff ** 2) / (2 * (target_cal * 0.3) ** 2))
        else:
            cal_score = 0.5

        # 2. Macro Balance Score (35%)
        total_macros = recipe_protein + recipe_carbs + recipe_fat
        if total_macros > 0:
            p_ratio = recipe_protein / total_macros
            c_ratio = recipe_carbs / total_macros
            f_ratio = recipe_fat / total_macros

            # Optimal ranges: Protein 15-35%, Carbs 40-65%, Fat 20-35%
            p_score = 1.0 if 0.15 <= p_ratio <= 0.35 else max(0, 1 - abs(p_ratio - 0.25) * 2)
            c_score = 1.0 if 0.40 <= c_ratio <= 0.65 else max(0, 1 - abs(c_ratio - 0.50) * 2)
            f_score = 1.0 if 0.20 <= f_ratio <= 0.35 else max(0, 1 - abs(f_ratio - 0.27) * 2)

            macro_score = (p_score + c_score + f_score) / 3
        else:
            macro_score = 0.5

        # Fiber bonus
        if recipe_cal > 0:
            fiber_per_100cal = recipe_fiber / (recipe_cal / 100)
            fiber_bonus = min(0.1, fiber_per_100cal * 0.02)
            macro_score = min(1.0, macro_score + fiber_bonus)

        # 3. Disease Compliance Score (30%)
        disease_score = 1.0

        # Define nutrient targets per meal
        targets = {
            'calories': target_cal,
            'fat': 65 * meal_alloc,
            'saturated_fat': 20 * meal_alloc,
            'sodium': 2300 * meal_alloc,
            'carbohydrates': 300 * meal_alloc,
            'sugar': 50 * meal_alloc,
            'fiber': 25 * meal_alloc,
            'protein': 50 * meal_alloc,
        }

        nutrient_values = {
            'calories': recipe_cal,
            'fat': recipe_fat,
            'saturated_fat': recipe_satfat,
            'sodium': recipe_sodium,
            'carbohydrates': recipe_carbs,
            'sugar': recipe_sugar,
            'fiber': recipe_fiber,
            'protein': recipe_protein,
        }

        for nutrient, target in targets.items():
            influence = disease_influences.get(nutrient, 0)
            value = nutrient_values.get(nutrient, 0)

            if influence < 0 and target > 0:  # Should limit this nutrient
                if value > target:
                    penalty = abs(influence) * (value / target - 1) * 0.3
                    disease_score -= min(0.3, penalty)

            elif influence > 0 and target > 0:  # Should increase this nutrient
                if value >= target * 0.7:
                    bonus = influence * 0.1
                    disease_score += min(0.1, bonus)

        disease_score = max(0, min(1, disease_score))

        # 4. BMI-based Adjustment
        bmi_modifier = 0
        if bmi_category == 'underweight' and recipe_cal > target_cal:
            bmi_modifier = 0.05
        elif bmi_category in ['overweight', 'obese'] and recipe_cal < target_cal:
            bmi_modifier = 0.05

        # Final score
        final_score = (
            0.35 * cal_score +
            0.35 * macro_score +
            0.30 * disease_score +
            bmi_modifier
        )

        return round(max(0, min(1, final_score)), 3)

    def _extract_features(
        self,
        recipe: Dict,
        user_profile: Dict,
        disease_influences: Dict,
        meal_type: str
    ) -> Dict:
        """Extract features for ML model."""
        nutrition = recipe.get('nutrition', {})

        # Meal type encoding
        meal_encoding = {
            'breakfast': [1, 0, 0],
            'lunch': [0, 1, 0],
            'dinner': [0, 0, 1]
        }
        meal_vec = meal_encoding.get(meal_type, [0, 0, 0])

        features = {
            # User features
            'age': user_profile.get('age', 30),
            'sex_male': 1 if user_profile.get('sex') == 'male' else 0,
            'height_cm': user_profile.get('height_cm', 170),
            'weight_kg': user_profile.get('weight_kg', 70),
            'bmi': user_profile.get('bmi', 24),
            'bmr': user_profile.get('bmr', 1600),
            'tdee': user_profile.get('tdee', 2000),
            'n_diseases': user_profile.get('n_diseases', 0),

            # Activity level encoding
            'activity_sedentary': 1 if user_profile.get('activity_level') == 'sedentary' else 0,
            'activity_lightly': 1 if user_profile.get('activity_level') == 'lightly_active' else 0,
            'activity_moderately': 1 if user_profile.get('activity_level') == 'moderately_active' else 0,
            'activity_very': 1 if user_profile.get('activity_level') == 'very_active' else 0,
            'activity_extremely': 1 if user_profile.get('activity_level') == 'extremely_active' else 0,

            # Meal type encoding
            'meal_breakfast': meal_vec[0],
            'meal_lunch': meal_vec[1],
            'meal_dinner': meal_vec[2],

            # Recipe nutrition
            'recipe_calories': nutrition.get('calories', 0),
            'recipe_fat': nutrition.get('fat_g', 0),
            'recipe_saturated_fat': nutrition.get('saturated_fat_g', 0),
            'recipe_carbs': nutrition.get('carbohydrates_g', 0),
            'recipe_fiber': nutrition.get('fiber_g', 0),
            'recipe_sugar': nutrition.get('sugar_g', 0),
            'recipe_protein': nutrition.get('protein_g', 0),
            'recipe_sodium': nutrition.get('sodium_mg', 0),

            # Disease influences
            'disease_calories_influence': disease_influences.get('calories', 0),
            'disease_fat_influence': disease_influences.get('fat', 0),
            'disease_saturated_fat_influence': disease_influences.get('saturated_fat', 0),
            'disease_sodium_influence': disease_influences.get('sodium', 0),
            'disease_carbs_influence': disease_influences.get('carbohydrates', 0),
            'disease_fiber_influence': disease_influences.get('fiber', 0),
            'disease_sugar_influence': disease_influences.get('sugar', 0),
            'disease_protein_influence': disease_influences.get('protein', 0),
        }

        return features

    def predict_nutrition_from_image(self, image_path: str) -> Optional[Dict]:
        """
        Predict nutritional content from meal image using CNN model.
        This requires a trained image recognition model.
        """
        if self.model_type != 'tensorflow':
            logger.warning("Image prediction requires TensorFlow model")
            return None

        try:
            import tensorflow as tf
            from PIL import Image

            # Load and preprocess image
            img = Image.open(image_path)
            img = img.resize((224, 224))
            img_array = np.array(img) / 255.0
            img_array = np.expand_dims(img_array, axis=0)

            # Predict
            predictions = self.model.predict(img_array)

            # Convert predictions to nutritional values
            # This depends on your model's output structure
            nutrition = {
                'calories': float(predictions[0][0]),
                'protein_g': float(predictions[0][1]),
                'carbs_g': float(predictions[0][2]),
                'fat_g': float(predictions[0][3]),
            }

            return nutrition

        except Exception as e:
            logger.error(f"Image prediction failed: {e}")
            return None

    def predict_meal_type(self, recipe_name: str, nutrition: Dict) -> str:
        """
        Predict meal type (breakfast/lunch/dinner) from recipe name and nutrition.
        """
        name_lower = recipe_name.lower()

        # Keyword-based classification
        breakfast_keywords = ['breakfast', 'morning', 'omelette', 'pancake', 'oatmeal', 'cereal']
        dinner_keywords = ['dinner', 'evening', 'steak', 'roast', 'pasta', 'salmon']

        if any(kw in name_lower for kw in breakfast_keywords):
            return 'breakfast'
        elif any(kw in name_lower for kw in dinner_keywords):
            return 'dinner'

        # Calorie-based heuristic
        calories = nutrition.get('calories', 0)
        if calories < 350:
            return 'breakfast'
        elif calories > 700:
            return 'dinner'
        else:
            return 'lunch'


# Global predictor instance
meal_predictor = MealPredictor()


def initialize_predictor():
    """Initialize the global meal predictor."""
    meal_predictor.load_model('xgboost')
    logger.info("Meal predictor initialized")
