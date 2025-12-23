from django.contrib.auth.models import AbstractUser
from django.db import models
from django.conf import settings

# 1. Custom User Model
class CustomUser(AbstractUser):
    preferred_language = models.CharField(max_length=10, choices=[('en', 'English'), ('ur', 'Urdu')], default='en')
    travel_style = models.CharField(max_length=20, choices=[('budget', 'Budget'), ('luxury', 'Luxury'), ('adventure', 'Adventure')], default='adventure')
    achievements = models.JSONField(default=dict, blank=True)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    
    # [New] FCM Token for Notifications
    fcm_token = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self): return self.username

# 2. Trip Model
class Trip(models.Model):
    title = models.CharField(max_length=200)
    start_date = models.DateField()
    end_date = models.DateField()
    is_completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    members = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='trips')
    image = models.ImageField(upload_to='trip_images/', blank=True, null=True)

    def __str__(self): return self.title

# 3. Itinerary Model
class ItineraryItem(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='itinerary')
    location_name = models.CharField(max_length=200)
    time = models.TimeField()
    notes = models.TextField(blank=True, null=True)
    type = models.CharField(max_length=20, default='activity')

# 4. Expense Model
class Expense(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='expenses')
    description = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='PKR')
    paid_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='expenses_paid', on_delete=models.CASCADE)
    participants = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='expenses_participated')
    date = models.DateField(auto_now_add=True)

# 5. Listing Model (Hotels/Restaurants)
class Listing(models.Model):
    TYPES = [('hotel', 'Hotel'), ('food', 'Restaurant'), ('activity', 'Activity')]
    title = models.CharField(max_length=200)
    type = models.CharField(max_length=20, choices=TYPES)
    description = models.TextField()
    price = models.CharField(max_length=50)
    rating = models.FloatField(default=4.5)
    latitude = models.FloatField()
    longitude = models.FloatField()
    image = models.ImageField(upload_to='listings/', blank=True, null=True)
    is_sponsored = models.BooleanField(default=False)

    def __str__(self): return self.title

# 6. Booking Model
class Booking(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bookings')
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name='bookings')
    booking_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default='pending')

    def __str__(self): return f"{self.user.username} - {self.listing.title}"

# 7. Safety Alert Model (SOS)
class SafetyAlert(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='alerts')
    latitude = models.FloatField()
    longitude = models.FloatField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_resolved = models.BooleanField(default=False)

    def __str__(self): return f"SOS: {self.user.username} at {self.timestamp}"