"""Django models for NutriFit API."""

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class UserManager(BaseUserManager):
    """Custom user manager for NutriFit User model."""
    
    def create_user(self, username, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required')
        if not username:
            raise ValueError('Username is required')
        
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_staff', False)
        extra_fields.setdefault('is_superuser', False)
        
        email = self.normalize_email(email)
        user = self.model(username=username, email=email, **extra_fields)
        
        if password:
            user.set_password(password)
        
        user.save(using=self._db)
        return user
    
    def create_superuser(self, username, email, password=None, **extra_fields):
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        
        return self.create_user(username, email, password, **extra_fields)
    
    def create_google_user(self, username, email, google_id):
        email = self.normalize_email(email)
        user = self.model(
            username=username,
            email=email,
            google_id=google_id,
            is_active=True
        )
        user.save(using=self._db)
        return user


class User(AbstractBaseUser, PermissionsMixin):
    """Custom user model for NutriFit."""
    
    username = models.CharField(max_length=30, unique=True)
    email = models.EmailField(max_length=255, unique=True)
    google_id = models.CharField(max_length=255, unique=True, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    objects = UserManager()
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
    
    class Meta:
        db_table = 'users'
    
    def __str__(self):
        return self.email


class Cart(models.Model):
    """Shopping cart for a user."""
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'carts'
    
    def __str__(self):
        return f"Cart for {self.user.username}"
    
    @property
    def total_items(self):
        return sum(item.quantity for item in self.items.all())


class CartItem(models.Model):
    """Individual item in a cart."""
    
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    recipe_id = models.IntegerField()
    quantity = models.PositiveIntegerField(default=1)
    added_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'cart_items'
        unique_together = ['cart', 'recipe_id']
    
    def __str__(self):
        return f"Recipe {self.recipe_id} x{self.quantity}"


class Disease(models.Model):
    """Reference table for supported diseases."""
    
    name = models.CharField(max_length=100, unique=True)
    category = models.CharField(max_length=50)
    description = models.TextField(blank=True)
    
    # Nutrient influence scores (-1.0 to 1.0)
    calories_influence = models.FloatField(default=0.0)
    fat_influence = models.FloatField(default=0.0)
    sat_fat_influence = models.FloatField(default=0.0)
    cholesterol_influence = models.FloatField(default=0.0)
    sodium_influence = models.FloatField(default=0.0)
    carbs_influence = models.FloatField(default=0.0)
    fiber_influence = models.FloatField(default=0.0)
    sugar_influence = models.FloatField(default=0.0)
    protein_influence = models.FloatField(default=0.0)
    
    class Meta:
        db_table = 'diseases'
        ordering = ['category', 'name']
    
    def __str__(self):
        return f"{self.name} ({self.category})"
    
    def get_influence_profile(self):
        return {
            'calories': self.calories_influence,
            'fat': self.fat_influence,
            'saturated_fat': self.sat_fat_influence,
            'cholesterol': self.cholesterol_influence,
            'sodium': self.sodium_influence,
            'carbohydrates': self.carbs_influence,
            'fiber': self.fiber_influence,
            'sugar': self.sugar_influence,
            'protein': self.protein_influence,
        }

class UserHealthProfile(models.Model):
    """User health profile containing calculated daily limits."""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='health_profile')
    target_calories = models.FloatField(default=2000.0)
    target_protein = models.FloatField(default=50.0)
    target_carbs = models.FloatField(default=250.0)
    target_fat = models.FloatField(default=70.0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'user_health_profiles'

    def __str__(self):
        return f"Health Profile for {self.user.username}"


class MealLog(models.Model):
    """Tracks meals consumed by the user."""
    MEAL_TYPES = (
        ('Breakfast', 'Breakfast'),
        ('Lunch', 'Lunch'),
        ('Dinner', 'Dinner'),
        ('Snack', 'Snack'),
        ('Outside', 'Outside Meal'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='meal_logs')
    date = models.DateField(auto_now_add=True)
    meal_type = models.CharField(max_length=20, choices=MEAL_TYPES)
    recipe_id = models.IntegerField(null=True, blank=True)
    recipe_name = models.CharField(max_length=255)
    calories = models.FloatField(default=0.0)
    protein = models.FloatField(default=0.0)
    carbs = models.FloatField(default=0.0)
    fat = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'meal_logs'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.recipe_name} ({self.date})"
    

