from django.urls import path
from .views import (
    RegisterView, LoginView, ProfileView, FCMTokenUpdateView, # [NEW]
    TripListCreateView, TripDetailView, ItineraryCreateView,
    LeaveTripView, ManageMembersView,
    ExpenseCreateView, SettlementView,
    ListingListView, BookingListCreateView,
    AIChatView, SOSCreateView
)

urlpatterns = [
    # Auth
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/profile/', ProfileView.as_view(), name='profile'),
    path('auth/fcm/', FCMTokenUpdateView.as_view(), name='fcm-update'), # [NEW]

    # Trips
    path('trips/', TripListCreateView.as_view(), name='trip-list-create'),
    path('trips/<int:pk>/', TripDetailView.as_view(), name='trip-detail'),
    path('trips/<int:trip_id>/itinerary/', ItineraryCreateView.as_view(), name='add-itinerary'),

    # Settings
    path('trips/<int:pk>/leave/', LeaveTripView.as_view(), name='trip-leave'),
    path('trips/<int:pk>/members/', ManageMembersView.as_view(), name='trip-members'),

    # Expenses
    path('trips/<int:trip_id>/expenses/', ExpenseCreateView.as_view(), name='add-expense'),
    path('trips/<int:trip_id>/settlement/', SettlementView.as_view(), name='trip-settlement'),

    # Explore
    path('listings/', ListingListView.as_view(), name='listing-list'),
    path('bookings/', BookingListCreateView.as_view(), name='booking-list-create'),

    # AI & Safety
    path('trips/<int:trip_id>/chat/', AIChatView.as_view(), name='ai-chat'),
    path('safety/alert/', SOSCreateView.as_view(), name='sos-alert'),
]