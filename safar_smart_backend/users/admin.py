from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, Trip, ItineraryItem, Expense, Listing, Booking, SafetyAlert

class CustomUserAdmin(UserAdmin):
    model = CustomUser
    # These fields MUST exist in models.py (which we ensured above)
    list_display = ['username', 'email', 'travel_style', 'preferred_language', 'is_staff']
    
    fieldsets = UserAdmin.fieldsets + (
        ('Safar Smart Profile', {'fields': ('travel_style', 'preferred_language', 'achievements', 'avatar', 'fcm_token')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Safar Smart Profile', {'fields': ('travel_style', 'preferred_language', 'achievements', 'avatar', 'fcm_token')}),
    )

# Register all models
admin.site.register(CustomUser, CustomUserAdmin)
admin.site.register(Trip)
admin.site.register(ItineraryItem)
admin.site.register(Expense)
admin.site.register(Listing)
admin.site.register(Booking)
admin.site.register(SafetyAlert)