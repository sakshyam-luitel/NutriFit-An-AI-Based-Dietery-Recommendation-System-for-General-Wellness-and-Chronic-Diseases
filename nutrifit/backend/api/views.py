"""API Views for NutriFit."""

import uuid
from datetime import datetime
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.conf import settings

from .models import User, Cart, CartItem, Disease
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,
    GoogleAuthSerializer, DiseaseSerializer,
    RecommendationRequestSerializer, CartItemSerializer,
    CartItemCreateSerializer, CartSerializer
)
from ml_engine.inference import inference_engine

from allauth.socialaccount.providers.google.views import GoogleOAuth2Adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from dj_rest_auth.registration.views import SocialLoginView

class GoogleLogin(SocialLoginView):
    adapter_class = GoogleOAuth2Adapter
    callback_url = 'http://localhost:5173/auth/google/callback'
    client_class = OAuth2Client


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


class HealthCheckView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        return Response({'status': 'healthy', 'service': 'nutrifit-api'})


class RegisterView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            tokens = get_tokens_for_user(user)
            return Response({
                **tokens,
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response({'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = serializer.validated_data['user']
            tokens = get_tokens_for_user(user)
            return Response({
                **tokens,
                'user': UserSerializer(user).data
            })
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


class GoogleAuthView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = GoogleAuthSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        credential = serializer.validated_data['credential']
        
        try:
            from google.oauth2 import id_token
            from google.auth.transport import requests
            
            idinfo = id_token.verify_oauth2_token(
                credential, requests.Request(), settings.GOOGLE_CLIENT_ID
            )
            
            email = idinfo['email']
            google_id = idinfo['sub']
            name = idinfo.get('name', email.split('@')[0])
            
            try:
                user = User.objects.get(email=email)
                if not user.google_id:
                    user.google_id = google_id
                    user.save()
            except User.DoesNotExist:
                username = name.replace(' ', '_').lower()[:25]
                base_username = username
                counter = 1
                while User.objects.filter(username=username).exists():
                    username = f"{base_username}_{counter}"
                    counter += 1
                
                user = User.objects.create_google_user(
                    username=username,
                    email=email,
                    google_id=google_id
                )
                Cart.objects.create(user=user)
            
            tokens = get_tokens_for_user(user)
            return Response({
                **tokens,
                'user': UserSerializer(user).data
            })
            
        except ValueError as e:
            return Response({'error': 'Invalid token'}, status=status.HTTP_401_UNAUTHORIZED)


class RefreshTokenView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return Response({'error': 'Refresh token required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            refresh = RefreshToken(refresh_token)
            return Response({
                'access': str(refresh.access_token),
                'refresh': str(refresh)
            })
        except Exception:
            return Response({'error': 'Invalid refresh token'}, status=status.HTTP_401_UNAUTHORIZED)


class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        return Response(UserSerializer(request.user).data)


class DiseaseListView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        diseases = Disease.objects.all()
        category = request.query_params.get('category')
        if category:
            diseases = diseases.filter(category=category)
        
        serializer = DiseaseSerializer(diseases, many=True)
        
        categories = Disease.objects.values_list('category', flat=True).distinct()
        
        return Response({
            'diseases': serializer.data,
            'categories': list(categories),
            'total_count': diseases.count()
        })


class RecommendationsView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = RecommendationRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data
        
        disease_profiles = []
        if data['disease_ids']:
            diseases = Disease.objects.filter(id__in=data['disease_ids'])
            disease_profiles = [d.get_influence_profile() for d in diseases]
        
        results = inference_engine.get_recommendations(
            age=data['age'],
            sex=data['sex'],
            height_cm=data['height_cm'],
            weight_kg=data['weight_kg'],
            activity_level=data['activity_level'],
            disease_profiles=disease_profiles,
            dietary_goal=data.get('dietary_goal', 'maintenance'),
        )
        
        if request.user.is_authenticated:
            # We construct rough targets based on metrics.
            # Assuming TDEE is calories, use standard macro breakdown 50/30/20 (Carbs/Protein/Fat).
            tdee = results['computed_metrics'].get('tdee_kcal', 2000)
            
            # Apply Goal
            goal = data.get('dietary_goal', 'maintenance')
            target_cal = tdee
            if goal == 'weight_loss':
                target_cal = tdee - 500
            elif goal == 'muscle_gain':
                target_cal = tdee + 300
            
            profile, _ = UserHealthProfile.objects.get_or_create(user=request.user)
            profile.target_calories = target_cal
            profile.target_carbs = (target_cal * 0.5) / 4.0
            profile.target_protein = (target_cal * 0.25) / 4.0
            profile.target_fat = (target_cal * 0.25) / 9.0
            profile.save()

        return Response({
            'computed_metrics': results['computed_metrics'],
            'recommendations': results['recommendations'],
            'request_id': str(uuid.uuid4()),
            'generated_at': datetime.utcnow().isoformat()
        })


class RecipeDetailView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request, recipe_id):
        recipe = inference_engine.get_recipe_by_id(recipe_id)
        if not recipe:
            return Response({'error': 'Recipe not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(recipe)


class CartView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        items = cart.items.all()

        nutrition_totals = {
            'calories': 0, 'fat_g': 0, 'saturated_fat_g': 0,
            'carbohydrates_g': 0, 'fiber_g': 0, 'sugar_g': 0,
            'protein_g': 0, 'sodium_mg': 0
        }

        serialized_items = CartItemSerializer(items, many=True).data

        for item_data in serialized_items:
            recipe = inference_engine.get_recipe_by_id(item_data['recipe_id'])
            if recipe:
                item_data['recipe'] = recipe
                if 'nutrition' in recipe:
                    n = recipe['nutrition']
                    qty = item_data['quantity']
                    for key in nutrition_totals:
                        nutrition_totals[key] += n.get(key, 0) * qty

        return Response({
            'items': serialized_items,
            'total_items': cart.total_items,
            'nutrition_totals': nutrition_totals
        })
    
    def post(self, request):
        serializer = CartItemCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        
        cart, _ = Cart.objects.get_or_create(user=request.user)
        
        item, created = CartItem.objects.get_or_create(
            cart=cart,
            recipe_id=serializer.validated_data['recipe_id'],
            defaults={'quantity': serializer.validated_data['quantity']}
        )
        
        if not created:
            item.quantity += serializer.validated_data['quantity']
            item.quantity = min(item.quantity, 10)
            item.save()
        
        return Response(CartItemSerializer(item).data, 
                       status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
    
    def delete(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart.items.all().delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CartItemView(APIView):
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, item_id):
        try:
            cart = Cart.objects.get(user=request.user)
            item = cart.items.get(id=item_id)
        except (Cart.DoesNotExist, CartItem.DoesNotExist):
            return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)
        
        quantity = request.data.get('quantity')
        if quantity is not None:
            if not (1 <= quantity <= 10):
                return Response({'error': 'Quantity must be 1-10'}, status=status.HTTP_400_BAD_REQUEST)
            item.quantity = quantity
            item.save()
        
        return Response(CartItemSerializer(item).data)
    
    def delete(self, request, item_id):
        try:
            cart = Cart.objects.get(user=request.user)
            item = cart.items.get(id=item_id)
            item.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except (Cart.DoesNotExist, CartItem.DoesNotExist):
            return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)

from .models import MealLog, UserHealthProfile
from .serializers import MealLogSerializer, UserHealthProfileSerializer
from django.utils import timezone

class UserHealthProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, created = UserHealthProfile.objects.get_or_create(user=request.user)
        return Response(UserHealthProfileSerializer(profile).data)

    def post(self, request):
        profile, created = UserHealthProfile.objects.get_or_create(user=request.user)
        serializer = UserHealthProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MealLogListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        logs = MealLog.objects.filter(user=request.user, date=timezone.now().date())
        return Response(MealLogSerializer(logs, many=True).data)

    def post(self, request):
        serializer = MealLogSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MealLogDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            log = MealLog.objects.get(pk=pk, user=request.user)
            log.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except MealLog.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

class DailySummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        date = timezone.now().date()
        logs = MealLog.objects.filter(user=request.user, date=date)
        profile, _ = UserHealthProfile.objects.get_or_create(user=request.user)
        
        consumed = {
            'calories': sum(log.calories for log in logs),
            'protein': sum(log.protein for log in logs),
            'carbs': sum(log.carbs for log in logs),
            'fat': sum(log.fat for log in logs),
        }
        
        target = UserHealthProfileSerializer(profile).data
        
        return Response({
            'date': date,
            'consumed': consumed,
            'target': target,
            'logs': MealLogSerializer(logs, many=True).data
        })
