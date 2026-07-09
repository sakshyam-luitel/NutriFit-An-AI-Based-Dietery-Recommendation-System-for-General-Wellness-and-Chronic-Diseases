"""
NutriFit ML Inference Engine (v2)

Serves meal recommendations using:
1. SQLite recipe database (522K recipes) with indexed queries
2. Vectorized batch XGBoost prediction (or rule-based fallback)
3. Disease-aware hard constraint filtering
4. Adaptive meal allocation
5. Dietary goal support (weight_loss, maintenance, muscle_gain)

Model files in: ml_engine/models/
  - nutrifit_xgboost_model.json
  - feature_names.json

Recipe database in: data/
  - recipes.db (SQLite, created by load_recipes_to_db.py or Colab notebook)
  - recipes.json (legacy fallback)
"""

import json
import logging
import re
import sqlite3
from functools import lru_cache
from pathlib import Path
from typing import Dict, List, Optional

import numpy as np

logger = logging.getLogger(__name__)

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = Path(__file__).resolve().parent / 'models'
DATA_DIR = BASE_DIR / 'data'

# Constants
MEAL_ALLOCATION = {
    'breakfast': 0.25,
    'lunch': 0.50,
    'dinner': 0.25,
}

ACTIVITY_MULTIPLIERS = {
    'sedentary': 1.2,
    'lightly_active': 1.375,
    'moderately_active': 1.55,
    'very_active': 1.725,
    'extremely_active': 1.9,
}

# Number of candidate recipes to score per meal type
CANDIDATE_LIMIT = 5000

# Nutrition columns in the SQLite DB
NUTRITION_DB_COLS = [
    'calories', 'fat_g', 'saturated_fat_g', 'cholesterol_mg',
    'sodium_mg', 'carbohydrates_g', 'fiber_g', 'sugar_g', 'protein_g',
]


class NutriFitInferenceEngine:
    """Inference engine for meal recommendations."""

    def __init__(self):
        self.model = None
        self.feature_names = None
        self.use_ml_model = False
        self.use_sqlite = False
        self._db_path = None
        # Legacy JSON fallback
        self.recipes = []

    def initialize(self):
        """Initialize the engine - load recipes and model."""
        self._load_recipe_source()
        self._load_model()
        recipe_count = self._get_recipe_count()
        logger.info("NutriFit Inference Engine initialized")
        logger.info(f"Recipes: {recipe_count} ({'SQLite' if self.use_sqlite else 'JSON'})")
        logger.info(f"ML Model: {'Enabled' if self.use_ml_model else 'Disabled (rule-based)'}")

    # ==========================================
    # DATA LOADING
    # ==========================================

    def _load_recipe_source(self):
        """Load recipes from SQLite (preferred) or JSON (fallback)."""
        db_path = DATA_DIR / 'recipes.db'
        if db_path.exists():
            try:
                conn = sqlite3.connect(str(db_path))
                count = conn.execute('SELECT COUNT(*) FROM recipes').fetchone()[0]
                conn.close()
                if count > 0:
                    self._db_path = str(db_path)
                    self.use_sqlite = True
                    logger.info(f"Using SQLite database: {count:,} recipes")
                    return
            except Exception as e:
                logger.warning(f"SQLite load failed: {e}")

        # Fallback to JSON
        recipes_path = DATA_DIR / 'recipes.json'
        if recipes_path.exists():
            with open(recipes_path, 'r', encoding='utf-8') as f:
                self.recipes = json.load(f)
            logger.info(f"Loaded {len(self.recipes)} recipes from JSON")
        else:
            self.recipes = self._generate_sample_recipes()
            DATA_DIR.mkdir(exist_ok=True)
            with open(recipes_path, 'w') as f:
                json.dump(self.recipes, f, indent=2)
            logger.info(f"Generated {len(self.recipes)} sample recipes")

    def _load_model(self):
        """Load trained XGBoost model if available."""
        model_path = MODELS_DIR / 'nutrifit_xgboost_model.json'
        features_path = MODELS_DIR / 'feature_names.json'

        if not (model_path.exists() and features_path.exists()):
            logger.info(f"No trained model found. Place files in {MODELS_DIR}")
            return

        try:
            import xgboost as xgb
            self.model = xgb.XGBRegressor()
            self.model.load_model(str(model_path))

            with open(features_path, 'r') as f:
                self.feature_names = json.load(f)

            self.use_ml_model = True
            logger.info(f"Loaded XGBoost model ({len(self.feature_names)} features)")

        except ImportError:
            logger.warning("XGBoost not installed. Using rule-based scoring.")
        except Exception as e:
            logger.warning(f"Failed to load model: {e}. Using rule-based scoring.")

    def _get_recipe_count(self) -> int:
        if self.use_sqlite:
            conn = sqlite3.connect(self._db_path)
            count = conn.execute('SELECT COUNT(*) FROM recipes').fetchone()[0]
            conn.close()
            return count
        return len(self.recipes)

    def _get_db_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self._db_path)
        conn.row_factory = sqlite3.Row
        return conn

    # ==========================================
    # HEALTH METRICS
    # ==========================================

    def compute_bmi(self, weight_kg: float, height_cm: float) -> float:
        return weight_kg / ((height_cm / 100) ** 2)

    def get_bmi_category(self, bmi: float) -> str:
        if bmi < 18.5:
            return 'underweight'
        elif bmi < 25:
            return 'normal'
        elif bmi < 30:
            return 'overweight'
        return 'obese'

    def compute_bmr(self, weight_kg: float, height_cm: float, age: int, sex: str) -> float:
        bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age
        return bmr + 5 if sex == 'male' else bmr - 161

    def compute_tdee(self, bmr: float, activity_level: str) -> float:
        return bmr * ACTIVITY_MULTIPLIERS.get(activity_level, 1.2)

    # ==========================================
    # DISEASE HANDLING
    # ==========================================

    def aggregate_disease_influences(self, disease_profiles: List[Dict]) -> Dict[str, float]:
        keys = ['calories', 'fat', 'saturated_fat', 'cholesterol',
                'sodium', 'carbohydrates', 'fiber', 'sugar', 'protein']
        if not disease_profiles:
            return {k: 0.0 for k in keys}

        aggregated = {}
        for key in keys:
            values = [p.get(key, 0) for p in disease_profiles]
            aggregated[key] = sum(values) / len(values) if values else 0
        return aggregated

    # ==========================================
    # ADAPTIVE MEAL ALLOCATION
    # ==========================================

    def _calculate_optimal_meal_allocation(
        self, disease_profiles: List[Dict], bmi_category: str
    ) -> Dict[str, float]:
        allocation = {'breakfast': 0.25, 'lunch': 0.50, 'dinner': 0.25}

        if not disease_profiles:
            return allocation

        categories = [d.get('category', '').lower() for d in disease_profiles]
        names = [d.get('name', '').lower() for d in disease_profiles]

        has_diabetes = any('diabetes' in n for n in names)
        has_metabolic = any(c in ['metabolic', 'hormonal'] for c in categories)
        has_digestive = any(c == 'digestive' for c in categories)
        has_cardiovascular = any(c == 'cardiovascular' for c in categories)
        has_renal = any(c in ['renal', 'kidney'] for c in categories)
        has_hepatic = any(c in ['hepatic', 'liver'] for c in categories)

        avg_cal_inf = sum(d.get('calories_influence', 0) for d in disease_profiles) / len(disease_profiles)

        if has_diabetes or has_metabolic:
            allocation = {'breakfast': 0.30, 'lunch': 0.45, 'dinner': 0.25}
        elif has_digestive:
            allocation = {'breakfast': 0.30, 'lunch': 0.40, 'dinner': 0.30}
        elif has_cardiovascular:
            allocation = {'breakfast': 0.35, 'lunch': 0.45, 'dinner': 0.20}
        elif has_renal:
            allocation = {'breakfast': 0.28, 'lunch': 0.44, 'dinner': 0.28}
        elif has_hepatic:
            allocation = {'breakfast': 0.30, 'lunch': 0.40, 'dinner': 0.30}
        elif bmi_category in ['obese', 'overweight'] or avg_cal_inf < -0.2:
            allocation = {'breakfast': 0.30, 'lunch': 0.50, 'dinner': 0.20}
        elif bmi_category == 'underweight' or avg_cal_inf > 0.2:
            allocation = {'breakfast': 0.25, 'lunch': 0.45, 'dinner': 0.30}

        total = sum(allocation.values())
        if abs(total - 1.0) > 0.01:
            allocation = {k: v / total for k, v in allocation.items()}

        return allocation

    # ==========================================
    # RECIPE QUERYING (SQLite)
    # ==========================================

    def _query_candidates_sqlite(
        self, meal_type: str, disease_influences: Dict,
        tdee: float, meal_alloc: float, limit: int = CANDIDATE_LIMIT
    ) -> List[Dict]:
        """Query candidate recipes from SQLite with constraint-based filtering."""
        conn = self._get_db_connection()

        meal_tdee = tdee * meal_alloc
        conditions = ["category = ?"]
        params: list = [meal_type]

        # Hard constraint SQL WHERE clauses for strong negative influences
        constraint_map = {
            'sugar': ('sugar_g', 50 * meal_alloc),
            'sodium': ('sodium_mg', 2300 * meal_alloc),
            'saturated_fat': ('saturated_fat_g', 20 * meal_alloc),
            'fat': ('fat_g', 65 * meal_alloc),
            'carbohydrates': ('carbohydrates_g', 300 * meal_alloc),
            'protein': ('protein_g', 50 * meal_alloc),
            'cholesterol': ('cholesterol_mg', 300 * meal_alloc),
            'calories': ('calories', meal_tdee),
        }

        for nutrient, (col, target) in constraint_map.items():
            inf = disease_influences.get(nutrient, 0)
            if inf < -0.5:
                upper = target * (1 + inf)  # inf is negative, so this reduces the limit
                conditions.append(f"{col} <= ?")
                params.append(max(upper, 0))
            elif -0.5 <= inf < -0.2:
                upper = target * 1.3
                conditions.append(f"{col} <= ?")
                params.append(upper)

        where = ' AND '.join(conditions)
        query = f"""
            SELECT id, name, description, category, keywords, ingredients,
                   instructions, image_url, calories, fat_g, saturated_fat_g,
                   cholesterol_mg, sodium_mg, carbohydrates_g, fiber_g,
                   sugar_g, protein_g
            FROM recipes
            WHERE {where}
            ORDER BY ABS(calories - ?) ASC
            LIMIT ?
        """
        params.extend([meal_tdee, limit])

        rows = conn.execute(query, params).fetchall()
        conn.close()

        # If too few results, retry without constraints
        if len(rows) < 20:
            logger.warning(f"{meal_type}: only {len(rows)} results with constraints, relaxing...")
            conn = self._get_db_connection()
            query = """
                SELECT id, name, description, category, keywords, ingredients,
                       instructions, image_url, calories, fat_g, saturated_fat_g,
                       cholesterol_mg, sodium_mg, carbohydrates_g, fiber_g,
                       sugar_g, protein_g
                FROM recipes WHERE category = ?
                ORDER BY ABS(calories - ?) ASC LIMIT ?
            """
            rows = conn.execute(query, [meal_type, meal_tdee, limit]).fetchall()
            conn.close()

        return [dict(row) for row in rows]

    def _query_candidates_json(
        self, meal_type: str, disease_profiles: List[Dict],
        tdee: float, meal_alloc: float
    ) -> List[Dict]:
        """Get candidate recipes from JSON (legacy path)."""
        meal_recipes = [r for r in self.recipes if r.get('meal_type') == meal_type]
        if not meal_recipes:
            meal_recipes = self.recipes

        if disease_profiles:
            meal_recipes = self._apply_hard_constraints(
                meal_recipes, disease_profiles, tdee, meal_alloc
            )

        return meal_recipes

    # ==========================================
    # VECTORIZED BATCH PREDICTION
    # ==========================================

    def _create_feature_matrix(
        self, user_profile: Dict, candidates: List[Dict],
        disease_influences: Dict, meal_type: str
    ) -> np.ndarray:
        """Create (N, F) feature matrix for vectorized batch prediction."""
        n = len(candidates)

        # User features (8)
        user_vec = np.array([
            user_profile['age'],
            1 if user_profile['sex'] == 'male' else 0,
            user_profile['height_cm'],
            user_profile['weight_kg'],
            user_profile['bmi'],
            user_profile['bmr'],
            user_profile['tdee'],
            user_profile.get('n_diseases', 0),
        ], dtype=np.float32)
        user_mat = np.tile(user_vec, (n, 1))

        # Activity one-hot (5)
        activity_levels = ['sedentary', 'lightly_active', 'moderately_active',
                           'very_active', 'extremely_active']
        act = np.zeros((n, 5), dtype=np.float32)
        if user_profile['activity_level'] in activity_levels:
            act[:, activity_levels.index(user_profile['activity_level'])] = 1

        # BMI category one-hot (4)
        bmi_cats = ['underweight', 'normal', 'overweight', 'obese']
        bmi_oh = np.zeros((n, 4), dtype=np.float32)
        if user_profile['bmi_category'] in bmi_cats:
            bmi_oh[:, bmi_cats.index(user_profile['bmi_category'])] = 1

        # Dietary goal one-hot (3) - only if model expects it
        has_goal_features = self.feature_names and 'goal_weight_loss' in self.feature_names
        if has_goal_features:
            goals = ['weight_loss', 'maintenance', 'muscle_gain']
            goal_oh = np.zeros((n, 3), dtype=np.float32)
            dg = user_profile.get('dietary_goal', 'maintenance')
            if dg in goals:
                goal_oh[:, goals.index(dg)] = 1

        # Recipe nutrition matrix (9 or 8 cols depending on cholesterol)
        has_cholesterol = self.feature_names and 'recipe_cholesterol' in self.feature_names

        if self.use_sqlite:
            # SQLite rows are dicts
            cals = np.array([r['calories'] for r in candidates], dtype=np.float32)
            fat = np.array([r['fat_g'] for r in candidates], dtype=np.float32)
            satfat = np.array([r['saturated_fat_g'] for r in candidates], dtype=np.float32)
            chol = np.array([r.get('cholesterol_mg', 0) for r in candidates], dtype=np.float32)
            carbs = np.array([r['carbohydrates_g'] for r in candidates], dtype=np.float32)
            fiber = np.array([r['fiber_g'] for r in candidates], dtype=np.float32)
            sugar = np.array([r['sugar_g'] for r in candidates], dtype=np.float32)
            prot = np.array([r['protein_g'] for r in candidates], dtype=np.float32)
            sodium = np.array([r['sodium_mg'] for r in candidates], dtype=np.float32)
        else:
            # JSON recipes have nested nutrition dict
            cals = np.array([r.get('nutrition', {}).get('calories', 0) for r in candidates], dtype=np.float32)
            fat = np.array([r.get('nutrition', {}).get('fat_g', 0) for r in candidates], dtype=np.float32)
            satfat = np.array([r.get('nutrition', {}).get('saturated_fat_g', 0) for r in candidates], dtype=np.float32)
            chol = np.array([r.get('nutrition', {}).get('cholesterol_mg', 0) for r in candidates], dtype=np.float32)
            carbs = np.array([r.get('nutrition', {}).get('carbohydrates_g', 0) for r in candidates], dtype=np.float32)
            fiber = np.array([r.get('nutrition', {}).get('fiber_g', 0) for r in candidates], dtype=np.float32)
            sugar = np.array([r.get('nutrition', {}).get('sugar_g', 0) for r in candidates], dtype=np.float32)
            prot = np.array([r.get('nutrition', {}).get('protein_g', 0) for r in candidates], dtype=np.float32)
            sodium = np.array([r.get('nutrition', {}).get('sodium_mg', 0) for r in candidates], dtype=np.float32)

        if has_cholesterol:
            recipe_mat = np.column_stack([cals, fat, satfat, chol, carbs, fiber, sugar, prot, sodium])
        else:
            recipe_mat = np.column_stack([cals, fat, satfat, carbs, fiber, sugar, prot, sodium])

        # Meal type one-hot (3)
        meals = ['breakfast', 'lunch', 'dinner']
        meal_oh = np.zeros((n, 3), dtype=np.float32)
        meal_oh[:, meals.index(meal_type)] = 1

        # Disease influences (9 or 8)
        if has_cholesterol:
            dis_keys = ['calories', 'fat', 'saturated_fat', 'cholesterol',
                        'sodium', 'carbohydrates', 'fiber', 'sugar', 'protein']
        else:
            dis_keys = ['calories', 'fat', 'saturated_fat',
                        'sodium', 'carbohydrates', 'fiber', 'sugar', 'protein']
        dis_vec = np.array([disease_influences.get(k, 0) for k in dis_keys], dtype=np.float32)
        dis_mat = np.tile(dis_vec, (n, 1))

        # Computed features (6)
        total_macros = prot + carbs + fat + 1e-6
        alloc = MEAL_ALLOCATION.get(meal_type, 0.33)
        computed = np.column_stack([
            cals / max(user_profile['tdee'], 1),
            prot / max(user_profile['weight_kg'], 1),
            user_profile['tdee'] * alloc - cals,
            prot / total_macros,
            carbs / total_macros,
            fat / total_macros,
        ]).astype(np.float32)

        # Stack all features
        parts = [user_mat, act, bmi_oh]
        if has_goal_features:
            parts.append(goal_oh)
        parts.extend([recipe_mat, meal_oh, dis_mat, computed])

        return np.hstack(parts)

    def _score_candidates_ml(
        self, user_profile: Dict, candidates: List[Dict],
        disease_influences: Dict, meal_type: str
    ) -> np.ndarray:
        """Score all candidates at once using batch prediction."""
        X = self._create_feature_matrix(user_profile, candidates, disease_influences, meal_type)
        scores = self.model.predict(X)
        return np.clip(scores, 0, 1)

    def _score_candidates_rule_based(
        self, candidates: List[Dict], tdee: float, bmi_category: str,
        disease_influences: Dict, meal_type: str, dietary_goal: str
    ) -> np.ndarray:
        """Vectorized rule-based scoring for all candidates at once."""
        n = len(candidates)
        alloc = MEAL_ALLOCATION.get(meal_type, 0.33)
        target_cal = tdee * alloc

        if self.use_sqlite:
            cals = np.array([r['calories'] for r in candidates], dtype=np.float32)
            fat = np.array([r['fat_g'] for r in candidates], dtype=np.float32)
            satfat = np.array([r['saturated_fat_g'] for r in candidates], dtype=np.float32)
            carbs = np.array([r['carbohydrates_g'] for r in candidates], dtype=np.float32)
            fiber = np.array([r['fiber_g'] for r in candidates], dtype=np.float32)
            sugar = np.array([r['sugar_g'] for r in candidates], dtype=np.float32)
            prot = np.array([r['protein_g'] for r in candidates], dtype=np.float32)
            sodium = np.array([r['sodium_mg'] for r in candidates], dtype=np.float32)
        else:
            cals = np.array([r.get('nutrition', {}).get('calories', 0) for r in candidates], dtype=np.float32)
            fat = np.array([r.get('nutrition', {}).get('fat_g', 0) for r in candidates], dtype=np.float32)
            satfat = np.array([r.get('nutrition', {}).get('saturated_fat_g', 0) for r in candidates], dtype=np.float32)
            carbs = np.array([r.get('nutrition', {}).get('carbohydrates_g', 0) for r in candidates], dtype=np.float32)
            fiber = np.array([r.get('nutrition', {}).get('fiber_g', 0) for r in candidates], dtype=np.float32)
            sugar = np.array([r.get('nutrition', {}).get('sugar_g', 0) for r in candidates], dtype=np.float32)
            prot = np.array([r.get('nutrition', {}).get('protein_g', 0) for r in candidates], dtype=np.float32)
            sodium = np.array([r.get('nutrition', {}).get('sodium_mg', 0) for r in candidates], dtype=np.float32)

        # 1. Calorie score (35%)
        cal_diff = np.abs(cals - target_cal)
        sigma = target_cal * 0.3
        cal_score = np.exp(-(cal_diff ** 2) / (2 * sigma ** 2))

        # 2. Macro balance score (35%)
        total_macros = prot + carbs + fat
        safe_total = np.maximum(total_macros, 1e-6)
        p_ratio = prot / safe_total
        c_ratio = carbs / safe_total
        f_ratio = fat / safe_total

        p_ok = np.where((p_ratio >= 0.15) & (p_ratio <= 0.35), 1.0,
                        np.maximum(0, 1 - np.abs(p_ratio - 0.25) * 2))
        c_ok = np.where((c_ratio >= 0.40) & (c_ratio <= 0.65), 1.0,
                        np.maximum(0, 1 - np.abs(c_ratio - 0.50) * 2))
        f_ok = np.where((f_ratio >= 0.20) & (f_ratio <= 0.35), 1.0,
                        np.maximum(0, 1 - np.abs(f_ratio - 0.27) * 2))
        macro_score = (p_ok + c_ok + f_ok) / 3

        # Fiber bonus
        safe_cals = np.maximum(cals, 1)
        fiber_bonus = np.minimum(0.1, (fiber / safe_cals * 100) * 0.02)
        macro_score = np.minimum(1.0, macro_score + fiber_bonus)

        # 3. Disease modifier (30%)
        disease_score = np.ones(n, dtype=np.float32)
        nutrient_targets = {
            'calories': (cals, target_cal),
            'fat': (fat, 65 * alloc),
            'saturated_fat': (satfat, 20 * alloc),
            'sodium': (sodium, 2300 * alloc),
            'carbohydrates': (carbs, 300 * alloc),
            'sugar': (sugar, 50 * alloc),
            'fiber': (fiber, 25 * alloc),
            'protein': (prot, 50 * alloc),
        }
        for nutrient, (values, target) in nutrient_targets.items():
            inf = disease_influences.get(nutrient, 0)
            if inf < 0 and target > 0:
                over = values > target
                penalty = np.abs(inf) * (values / target - 1) * 0.3
                disease_score -= np.where(over, np.minimum(0.3, penalty), 0)
            elif inf > 0 and target > 0:
                meets = values >= target * 0.7
                disease_score += np.where(meets, np.minimum(0.1, inf * 0.1), 0)
        disease_score = np.clip(disease_score, 0, 1)

        # 4. BMI modifier
        bmi_mod = np.zeros(n, dtype=np.float32)
        if bmi_category == 'underweight':
            bmi_mod = np.where(cals > target_cal, 0.05, 0)
        elif bmi_category == 'obese':
            bmi_mod = np.where(cals < target_cal, 0.05, 0)

        # 5. Dietary goal modifier
        goal_bonus = np.zeros(n, dtype=np.float32)
        if dietary_goal == 'weight_loss':
            goal_bonus += np.where(cals < target_cal * 0.85, 0.05, 0)
            goal_bonus += np.where(p_ratio > 0.25, 0.03, 0)
            goal_bonus += np.where(fiber > 5, 0.02, 0)
        elif dietary_goal == 'muscle_gain':
            goal_bonus += np.where(p_ratio > 0.30, 0.08, 0)
            goal_bonus += np.where(cals >= target_cal, 0.02, 0)
        elif dietary_goal == 'maintenance':
            in_range = (cals >= 0.9 * target_cal) & (cals <= 1.1 * target_cal)
            goal_bonus += np.where(in_range, 0.03, 0)

        scores = 0.35 * cal_score + 0.35 * macro_score + 0.30 * disease_score + bmi_mod + goal_bonus
        return np.clip(scores, 0, 1)

    # ==========================================
    # HARD CONSTRAINT FILTERING (JSON legacy)
    # ==========================================

    def _apply_hard_constraints(
        self, recipes: List[Dict], disease_profiles: List[Dict],
        tdee: float, meal_allocation: float
    ) -> List[Dict]:
        if not disease_profiles:
            return recipes

        filtered = []
        meal_tdee = tdee * meal_allocation

        for recipe in recipes:
            nutrition = recipe.get('nutrition', {})
            include = True

            for disease in disease_profiles:
                influences = {
                    'sugar': disease.get('sugar_influence', 0),
                    'sodium': disease.get('sodium_influence', 0),
                    'saturated_fat': disease.get('sat_fat_influence', 0),
                    'fat': disease.get('fat_influence', 0),
                    'carbs': disease.get('carbs_influence', 0),
                    'protein': disease.get('protein_influence', 0),
                    'calories': disease.get('calories_influence', 0),
                }

                targets = {
                    'sugar_g': 50 * meal_allocation,
                    'sodium_mg': 2300 * meal_allocation,
                    'saturated_fat_g': 20 * meal_allocation,
                    'fat_g': 65 * meal_allocation,
                    'carbohydrates_g': 300 * meal_allocation,
                    'protein_g': 50 * meal_allocation,
                }

                if influences['sugar'] < -0.5:
                    limit = targets['sugar_g'] * (1 + influences['sugar'])
                    if nutrition.get('sugar_g', 0) > limit:
                        include = False
                        break
                if influences['sodium'] < -0.5:
                    limit = targets['sodium_mg'] * (1 + influences['sodium'])
                    if nutrition.get('sodium_mg', 0) > limit:
                        include = False
                        break
                if influences['saturated_fat'] < -0.5:
                    limit = targets['saturated_fat_g'] * (1 + influences['saturated_fat'])
                    if nutrition.get('saturated_fat_g', 0) > limit:
                        include = False
                        break
                if influences['fat'] < -0.5:
                    limit = targets['fat_g'] * (1 + influences['fat'])
                    if nutrition.get('fat_g', 0) > limit:
                        include = False
                        break
                if influences['calories'] < -0.3:
                    limit = meal_tdee * (1 + influences['calories'] * 1.2)
                    if nutrition.get('calories', 0) > limit:
                        include = False
                        break

            if include:
                filtered.append(recipe)

        return filtered if len(filtered) >= 10 else recipes[:50]

    # ==========================================
    # FORMAT RECIPE OUTPUT
    # ==========================================

    def _format_recipe(self, recipe: Dict, score: float) -> Dict:
        """Format a recipe dict for API response."""
        if self.use_sqlite:
            # Parse keywords
            kw_raw = recipe.get('keywords', '')
            keywords = []
            if kw_raw and kw_raw != 'nan':
                keywords = [k.strip().strip('"\'') for k in re.split(r'[,\[\]]', kw_raw) if k.strip().strip('"\'')]

            # Parse ingredients
            ing_raw = recipe.get('ingredients', '')
            ingredients = []
            if ing_raw and ing_raw != 'nan':
                ingredients = [i.strip().strip('"\'') for i in re.split(r'[,\[\]]', ing_raw) if i.strip().strip('"\'')]

            # Parse instructions
            inst_raw = recipe.get('instructions', '')
            instructions = ''
            if inst_raw and inst_raw != 'nan':
                # Clean c() formatting from CSV
                inst_raw = re.sub(r'^c\(', '', inst_raw)
                inst_raw = re.sub(r'\)$', '', inst_raw)
                instructions = inst_raw.replace('", "', '. ').strip('"\'')

            return {
                'id': recipe['id'],
                'name': recipe.get('name', ''),
                'description': recipe.get('description', ''),
                'cuisine_type': recipe.get('category', ''),
                'ingredients': ingredients[:20],
                'instructions': instructions,
                'image_url': recipe.get('image_url', ''),
                'nutrition': {
                    'calories': round(recipe.get('calories', 0), 1),
                    'fat_g': round(recipe.get('fat_g', 0), 1),
                    'saturated_fat_g': round(recipe.get('saturated_fat_g', 0), 1),
                    'cholesterol_mg': round(recipe.get('cholesterol_mg', 0), 1),
                    'carbohydrates_g': round(recipe.get('carbohydrates_g', 0), 1),
                    'fiber_g': round(recipe.get('fiber_g', 0), 1),
                    'sugar_g': round(recipe.get('sugar_g', 0), 1),
                    'protein_g': round(recipe.get('protein_g', 0), 1),
                    'sodium_mg': round(recipe.get('sodium_mg', 0), 1),
                },
                'keywords': keywords[:10],
                'suitability_score': round(float(score), 3),
            }
        else:
            # JSON format - already structured
            result = {**recipe, 'suitability_score': round(float(score), 3)}
            # Ensure nutrition has cholesterol_mg
            if 'nutrition' in result and 'cholesterol_mg' not in result['nutrition']:
                result['nutrition']['cholesterol_mg'] = 0.0
            return result

    # ==========================================
    # MAIN RECOMMENDATION METHOD
    # ==========================================

    def get_recommendations(
        self, age: int, sex: str, height_cm: float, weight_kg: float,
        activity_level: str, disease_profiles: List[Dict],
        dietary_goal: str = 'maintenance',
        top_n: int = 10
    ) -> Dict:
        """Get personalized meal recommendations."""

        bmi = self.compute_bmi(weight_kg, height_cm)
        bmi_category = self.get_bmi_category(bmi)
        bmr = self.compute_bmr(weight_kg, height_cm, age, sex)
        tdee = self.compute_tdee(bmr, activity_level)

        disease_influences = self.aggregate_disease_influences(disease_profiles)

        user_profile = {
            'age': age, 'sex': sex, 'height_cm': height_cm, 'weight_kg': weight_kg,
            'activity_level': activity_level, 'bmi': round(bmi, 2),
            'bmi_category': bmi_category, 'bmr': round(bmr, 2), 'tdee': round(tdee, 2),
            'n_diseases': len(disease_profiles), 'dietary_goal': dietary_goal,
        }

        meal_allocation = self._calculate_optimal_meal_allocation(disease_profiles, bmi_category)
        recommendations = {}

        for meal_type in ['breakfast', 'lunch', 'dinner']:
            alloc = meal_allocation[meal_type]

            # Get candidates
            if self.use_sqlite:
                candidates = self._query_candidates_sqlite(
                    meal_type, disease_influences, tdee, alloc
                )
            else:
                candidates = self._query_candidates_json(
                    meal_type, disease_profiles, tdee, alloc
                )

            if not candidates:
                logger.warning(f"No candidates for {meal_type}")
                recommendations[meal_type] = []
                continue

            # Score candidates
            if self.use_ml_model:
                scores = self._score_candidates_ml(
                    user_profile, candidates, disease_influences, meal_type
                )
            else:
                scores = self._score_candidates_rule_based(
                    candidates, tdee, bmi_category,
                    disease_influences, meal_type, dietary_goal
                )

            # Introduce variety by adding some random noise (0 to 0.1) to scores
            scores = scores + np.random.uniform(0, 0.1, size=len(scores))

            # Top-K selection using argpartition (O(n) instead of O(n log n))
            k = min(top_n, len(scores))
            if k < len(scores):
                top_idx = np.argpartition(scores, -k)[-k:]
                top_idx = top_idx[np.argsort(scores[top_idx])[::-1]]
            else:
                top_idx = np.argsort(scores)[::-1]

            recommendations[meal_type] = [
                self._format_recipe(candidates[i], scores[i]) for i in top_idx
            ]

        return {
            'computed_metrics': {
                'bmi': round(bmi, 2),
                'bmi_category': bmi_category,
                'bmr_kcal': round(bmr, 2),
                'tdee_kcal': round(tdee, 2),
                'meal_allocation': meal_allocation,
            },
            'recommendations': recommendations,
        }

    # ==========================================
    # RECIPE LOOKUP
    # ==========================================

    @lru_cache(maxsize=512)
    def get_recipe_by_id(self, recipe_id: int) -> Optional[Dict]:
        """Get a single recipe by ID. Cached for fast repeated lookups."""
        if self.use_sqlite:
            conn = self._get_db_connection()
            row = conn.execute(
                'SELECT * FROM recipes WHERE id = ?', (recipe_id,)
            ).fetchone()
            conn.close()
            if row:
                recipe = dict(row)
                return self._format_recipe(recipe, 0.0)
            return None
        else:
            for recipe in self.recipes:
                if recipe.get('id') == recipe_id:
                    return recipe
            return None

    def recipe_exists(self, recipe_id: int) -> bool:
        if self.use_sqlite:
            conn = sqlite3.connect(self._db_path)
            exists = conn.execute(
                'SELECT 1 FROM recipes WHERE id = ? LIMIT 1', (recipe_id,)
            ).fetchone() is not None
            conn.close()
            return exists
        return any(r.get('id') == recipe_id for r in self.recipes)

    # ==========================================
    # SAMPLE RECIPES (Development fallback)
    # ==========================================

    def _generate_sample_recipes(self) -> List[Dict]:
        """Generate sample recipes for development when no data is available."""
        base_recipes = [
            {"id": 1, "name": "Dal Bhat", "description": "Traditional Nepali lentil soup with steamed rice", "cuisine_type": "nepali", "meal_type": "lunch", "ingredients": ["rice", "lentils", "turmeric", "cumin"], "instructions": "Cook lentils with spices. Serve with rice.", "image_url": "", "nutrition": {"calories": 450, "fat_g": 8, "saturated_fat_g": 2, "cholesterol_mg": 0, "carbohydrates_g": 75, "fiber_g": 12, "sugar_g": 4, "protein_g": 18, "sodium_mg": 400}, "keywords": ["vegetarian", "high-fiber"]},
            {"id": 2, "name": "Vegetable Momo", "description": "Steamed Nepali dumplings", "cuisine_type": "nepali", "meal_type": "breakfast", "ingredients": ["flour", "cabbage", "onion", "ginger"], "instructions": "Fill and steam dumplings.", "image_url": "", "nutrition": {"calories": 280, "fat_g": 6, "saturated_fat_g": 1, "cholesterol_mg": 0, "carbohydrates_g": 45, "fiber_g": 4, "sugar_g": 3, "protein_g": 10, "sodium_mg": 350}, "keywords": ["steamed", "vegetarian"]},
            {"id": 3, "name": "Chicken Momo", "description": "Steamed chicken dumplings", "cuisine_type": "nepali", "meal_type": "breakfast", "ingredients": ["flour", "chicken", "onion", "ginger"], "instructions": "Fill with chicken, steam.", "image_url": "", "nutrition": {"calories": 320, "fat_g": 10, "saturated_fat_g": 3, "cholesterol_mg": 55, "carbohydrates_g": 38, "fiber_g": 2, "sugar_g": 2, "protein_g": 22, "sodium_mg": 420}, "keywords": ["protein"]},
            {"id": 4, "name": "Grilled Chicken Breast", "description": "Lean grilled chicken with herbs", "cuisine_type": "western", "meal_type": "lunch", "ingredients": ["chicken breast", "olive oil", "herbs"], "instructions": "Season and grill.", "image_url": "", "nutrition": {"calories": 220, "fat_g": 6, "saturated_fat_g": 1.5, "cholesterol_mg": 80, "carbohydrates_g": 1, "fiber_g": 0, "sugar_g": 0, "protein_g": 42, "sodium_mg": 320}, "keywords": ["protein", "low-carb"]},
            {"id": 5, "name": "Quinoa Buddha Bowl", "description": "Nutritious bowl with quinoa and vegetables", "cuisine_type": "western", "meal_type": "lunch", "ingredients": ["quinoa", "chickpeas", "spinach", "avocado"], "instructions": "Arrange quinoa with toppings.", "image_url": "", "nutrition": {"calories": 420, "fat_g": 16, "saturated_fat_g": 2, "cholesterol_mg": 0, "carbohydrates_g": 55, "fiber_g": 12, "sugar_g": 6, "protein_g": 15, "sodium_mg": 380}, "keywords": ["vegetarian", "high-fiber"]},
            {"id": 6, "name": "Baked Salmon", "description": "Salmon with roasted vegetables", "cuisine_type": "western", "meal_type": "dinner", "ingredients": ["salmon", "broccoli", "carrots", "lemon"], "instructions": "Bake salmon with vegetables.", "image_url": "", "nutrition": {"calories": 380, "fat_g": 18, "saturated_fat_g": 3, "cholesterol_mg": 70, "carbohydrates_g": 15, "fiber_g": 5, "sugar_g": 6, "protein_g": 38, "sodium_mg": 420}, "keywords": ["omega-3", "protein"]},
            {"id": 7, "name": "Greek Salad", "description": "Fresh Mediterranean salad", "cuisine_type": "western", "meal_type": "breakfast", "ingredients": ["cucumber", "tomato", "feta", "olives"], "instructions": "Combine and dress.", "image_url": "", "nutrition": {"calories": 180, "fat_g": 12, "saturated_fat_g": 5, "cholesterol_mg": 25, "carbohydrates_g": 12, "fiber_g": 3, "sugar_g": 6, "protein_g": 7, "sodium_mg": 520}, "keywords": ["salad", "vegetarian"]},
            {"id": 8, "name": "Oatmeal with Berries", "description": "Healthy breakfast oatmeal", "cuisine_type": "western", "meal_type": "breakfast", "ingredients": ["oats", "milk", "berries", "honey"], "instructions": "Cook oats, top with berries.", "image_url": "", "nutrition": {"calories": 320, "fat_g": 6, "saturated_fat_g": 1.5, "cholesterol_mg": 5, "carbohydrates_g": 58, "fiber_g": 8, "sugar_g": 18, "protein_g": 10, "sodium_mg": 150}, "keywords": ["breakfast", "high-fiber"]},
            {"id": 9, "name": "Lentil Soup", "description": "Hearty lentil soup", "cuisine_type": "western", "meal_type": "lunch", "ingredients": ["lentils", "carrots", "celery", "tomatoes"], "instructions": "Simmer lentils with vegetables.", "image_url": "", "nutrition": {"calories": 250, "fat_g": 4, "saturated_fat_g": 0.5, "cholesterol_mg": 0, "carbohydrates_g": 40, "fiber_g": 15, "sugar_g": 6, "protein_g": 16, "sodium_mg": 480}, "keywords": ["soup", "high-fiber", "vegetarian"]},
            {"id": 10, "name": "Egg White Omelette", "description": "Protein-rich omelette", "cuisine_type": "western", "meal_type": "breakfast", "ingredients": ["egg whites", "spinach", "mushroom"], "instructions": "Cook egg whites with vegetables.", "image_url": "", "nutrition": {"calories": 140, "fat_g": 2, "saturated_fat_g": 0.5, "cholesterol_mg": 0, "carbohydrates_g": 6, "fiber_g": 2, "sugar_g": 3, "protein_g": 24, "sodium_mg": 380}, "keywords": ["breakfast", "low-calorie", "protein"]},
        ]

        all_recipes = list(base_recipes)
        recipe_id = 11
        variations = [("Light", -80, -4), ("Hearty", 100, 5), ("Spicy", 20, 1), ("Grilled", -30, -2)]

        for base in base_recipes:
            for var_name, cal_mod, fat_mod in variations:
                if recipe_id > 135:
                    break
                new = {
                    "id": recipe_id,
                    "name": f"{var_name} {base['name']}",
                    "description": f"{var_name} version of {base['name']}",
                    "cuisine_type": base["cuisine_type"],
                    "meal_type": base.get("meal_type", "lunch"),
                    "ingredients": base["ingredients"],
                    "instructions": base["instructions"],
                    "image_url": "",
                    "nutrition": {
                        **base["nutrition"],
                        "calories": max(100, base["nutrition"]["calories"] + cal_mod),
                        "fat_g": max(1, base["nutrition"]["fat_g"] + fat_mod),
                    },
                    "keywords": base["keywords"] + [var_name.lower()],
                }
                all_recipes.append(new)
                recipe_id += 1

        return all_recipes[:135]


# Singleton instance
inference_engine = NutriFitInferenceEngine()
