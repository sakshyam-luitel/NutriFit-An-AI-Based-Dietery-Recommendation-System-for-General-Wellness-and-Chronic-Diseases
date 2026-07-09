"""DRF Serializers for NutriFit API."""

from rest_framework import serializers
from django.contrib.auth import authenticate
from dj_rest_auth.registration.serializers import RegisterSerializer as DefaultRegisterSerializer
from .models import User, Cart, CartItem, Disease


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'created_at']
        read_only_fields = ['id', 'created_at']


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=30, min_length=3)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=8, write_only=True)

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already registered.")
        return value

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already taken.")
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        Cart.objects.create(user=user)
        return user


class CustomRegisterSerializer(DefaultRegisterSerializer):
    """dj-rest-auth register serializer that accepts a single password field."""
    password = serializers.CharField(write_only=True, min_length=8)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields.pop('password1', None)
        self.fields.pop('password2', None)

    def validate(self, data):
        data['password1'] = data.get('password', '')
        data['password2'] = data.get('password', '')
        return super().validate(data)

    def get_cleaned_data(self):
        return {
            'username': self.validated_data.get('username', ''),
            'password1': self.validated_data.get('password', ''),
            'email': self.validated_data.get('email', ''),
        }

    def save(self, request):
        user = super().save(request)
        Cart.objects.get_or_create(user=user)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, data):
        email = data.get('email')
        password = data.get('password')

        if email and password:
            user = authenticate(request=self.context.get('request'),
                              email=email, password=password)
            if not user:
                raise serializers.ValidationError("Invalid credentials")
        else:
            raise serializers.ValidationError("Email and password required")

        data['user'] = user
        return data


class GoogleAuthSerializer(serializers.Serializer):
    credential = serializers.CharField()


class RefreshTokenSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class DiseaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Disease
        fields = ['id', 'name', 'category', 'description']


class RecommendationRequestSerializer(serializers.Serializer):
    ACTIVITY_LEVELS = [
        ('sedentary', 'Sedentary'),
        ('lightly_active', 'Lightly Active'),
        ('moderately_active', 'Moderately Active'),
        ('very_active', 'Very Active'),
        ('extremely_active', 'Extremely Active'),
    ]

    SEX_CHOICES = [('male', 'Male'), ('female', 'Female')]

    DIETARY_GOALS = [
        ('weight_loss', 'Weight Loss'),
        ('maintenance', 'Maintenance'),
        ('muscle_gain', 'Muscle Gain'),
    ]

    age = serializers.IntegerField(min_value=1, max_value=120)
    sex = serializers.ChoiceField(choices=SEX_CHOICES)
    height_cm = serializers.FloatField(min_value=50, max_value=300)
    weight_kg = serializers.FloatField(min_value=20, max_value=500)
    activity_level = serializers.ChoiceField(choices=ACTIVITY_LEVELS)
    dietary_goal = serializers.ChoiceField(choices=DIETARY_GOALS, default='maintenance')
    disease_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        default=list
    )
    
    def validate_disease_ids(self, value):
        if value:
            existing_ids = set(Disease.objects.values_list('id', flat=True))
            invalid_ids = set(value) - existing_ids
            if invalid_ids:
                raise serializers.ValidationError(f"Invalid disease IDs: {list(invalid_ids)}")
        return value


class NutritionSerializer(serializers.Serializer):
    calories = serializers.FloatField()
    fat_g = serializers.FloatField()
    saturated_fat_g = serializers.FloatField()
    carbohydrates_g = serializers.FloatField()
    fiber_g = serializers.FloatField()
    sugar_g = serializers.FloatField()
    protein_g = serializers.FloatField()
    sodium_mg = serializers.FloatField()


class RecipeSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    description = serializers.CharField()
    cuisine_type = serializers.CharField()
    ingredients = serializers.ListField(child=serializers.CharField())
    instructions = serializers.CharField()
    image_url = serializers.CharField()
    nutrition = NutritionSerializer()
    suitability_score = serializers.FloatField()
    keywords = serializers.ListField(child=serializers.CharField())


class ComputedMetricsSerializer(serializers.Serializer):
    bmi = serializers.FloatField()
    bmi_category = serializers.CharField()
    bmr_kcal = serializers.FloatField()
    tdee_kcal = serializers.FloatField()


class RecommendationResponseSerializer(serializers.Serializer):
    computed_metrics = ComputedMetricsSerializer()
    recommendations = serializers.DictField()
    request_id = serializers.CharField()
    generated_at = serializers.DateTimeField()


class CartItemSerializer(serializers.ModelSerializer):
    recipe_name = serializers.SerializerMethodField()
    
    class Meta:
        model = CartItem
        fields = ['id', 'recipe_id', 'recipe_name', 'quantity', 'added_at']
        read_only_fields = ['id', 'added_at']
    
    def get_recipe_name(self, obj):
        from ml_engine.inference import inference_engine
        recipe = inference_engine.get_recipe_by_id(obj.recipe_id)
        return recipe.get('name', 'Unknown Recipe') if recipe else 'Unknown Recipe'


class CartItemCreateSerializer(serializers.Serializer):
    recipe_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=10, default=1)
    
    def validate_recipe_id(self, value):
        from ml_engine.inference import inference_engine
        if not inference_engine.recipe_exists(value):
            raise serializers.ValidationError(f"Recipe with ID {value} does not exist.")
        return value


class CartSerializer(serializers.Serializer):
    items = CartItemSerializer(many=True)
    total_items = serializers.IntegerField()
    nutrition_totals = NutritionSerializer(required=False)

from .models import MealLog, UserHealthProfile

class UserHealthProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserHealthProfile
        fields = ['target_calories', 'target_protein', 'target_carbs', 'target_fat']

class MealLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = MealLog
        fields = ['id', 'date', 'meal_type', 'recipe_id', 'recipe_name', 'calories', 'protein', 'carbs', 'fat', 'created_at']
        read_only_fields = ['id', 'date', 'created_at']
