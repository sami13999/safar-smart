from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Trip, ItineraryItem, Expense, Listing, Booking, SafetyAlert

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    avatar = serializers.ImageField(required=False, allow_null=True)
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'preferred_language', 'travel_style', 'achievements', 'password', 'avatar']
        extra_kwargs = {'password': {'write_only': True, 'required': False}}
    def create(self, validated_data): return User.objects.create_user(**validated_data)
    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items(): setattr(instance, attr, value)
        if password: instance.set_password(password)
        instance.save()
        return instance

class UserSummarySerializer(serializers.ModelSerializer):
    class Meta: model = User; fields = ['id', 'username', 'email', 'avatar']

class ItineraryItemSerializer(serializers.ModelSerializer):
    time = serializers.TimeField(format='%H:%M', input_formats=['%H:%M', '%H:%M:%S'])
    class Meta: model = ItineraryItem; fields = ['id', 'location_name', 'time', 'notes', 'type']

class ExpenseSerializer(serializers.ModelSerializer):
    paid_by = UserSummarySerializer(read_only=True)
    participants = UserSummarySerializer(many=True, read_only=True)
    class Meta: model = Expense; fields = ['id', 'description', 'amount', 'currency', 'paid_by', 'participants', 'date']

class TripSerializer(serializers.ModelSerializer):
    members = UserSummarySerializer(many=True, read_only=True)
    itinerary = ItineraryItemSerializer(many=True, read_only=True)
    expenses = ExpenseSerializer(many=True, read_only=True)
    image = serializers.ImageField(required=False)
    class Meta: model = Trip; fields = ['id', 'title', 'start_date', 'end_date', 'is_completed', 'created_at', 'members', 'itinerary', 'expenses', 'image']

class ListingSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False)
    class Meta: model = Listing; fields = '__all__'

class BookingSerializer(serializers.ModelSerializer):
    listing = ListingSerializer(read_only=True)
    class Meta: model = Booking; fields = ['id', 'listing', 'booking_date', 'status']

# --- NEW SAFETY SERIALIZER ---
class SafetyAlertSerializer(serializers.ModelSerializer):
    user = UserSummarySerializer(read_only=True)
    class Meta:
        model = SafetyAlert
        fields = '__all__'