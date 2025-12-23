from django.shortcuts import get_object_or_404
from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth import authenticate, get_user_model
from .serializers import (
    UserSerializer, TripSerializer, ItineraryItemSerializer, ExpenseSerializer, 
    UserSummarySerializer, ListingSerializer, BookingSerializer, SafetyAlertSerializer
)
from .models import Trip, ItineraryItem, Expense, Listing, Booking, SafetyAlert
from .firebase_service import send_multicast_notification

# --- AI CONFIGURATION (HUGGING FACE) ---
import requests
import json

# PASTE YOUR HUGGING FACE TOKEN BELOW
HF_API_TOKEN = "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"  # <--- PASTE YOUR KEY HERE

# We use Mistral-7B-Instruct because it's excellent for chat and free
HF_API_URL = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2"

def query_huggingface(payload):
    headers = {"Authorization": f"Bearer {HF_API_TOKEN}"}
    try:
        response = requests.post(HF_API_URL, headers=headers, json=payload)
        return response.json()
    except Exception as e:
        return {"error": str(e)}

User = get_user_model()

# --- AUTHENTICATION ---
class RegisterView(generics.CreateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, created = Token.objects.get_or_create(user=user)
        return Response({"user": serializer.data, "token": token.key}, status=status.HTTP_201_CREATED)

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    def post(self, request):
        user = authenticate(username=request.data.get("username"), password=request.data.get("password"))
        if user:
            token, created = Token.objects.get_or_create(user=user)
            return Response({"token": token.key, "user": UserSerializer(user).data})
        return Response({"error": "Invalid Credentials"}, status=status.HTTP_400_BAD_REQUEST)

class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)
    def get_object(self): return self.request.user

class FCMTokenUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request):
        token = request.data.get('fcm_token')
        if token:
            request.user.fcm_token = token
            request.user.save()
            return Response({"message": "Token updated"}, status=status.HTTP_200_OK)
        return Response({"error": "Token required"}, status=status.HTTP_400_BAD_REQUEST)

# --- TRIPS ---
class TripListCreateView(generics.ListCreateAPIView):
    serializer_class = TripSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)
    def get_queryset(self): return self.request.user.trips.all().order_by('start_date')
    def perform_create(self, serializer):
        trip = serializer.save()
        trip.members.add(self.request.user)

class TripDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TripSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self): return self.request.user.trips.all()

class ItineraryCreateView(generics.CreateAPIView):
    serializer_class = ItineraryItemSerializer
    permission_classes = [permissions.IsAuthenticated]
    def perform_create(self, serializer):
        trip = get_object_or_404(Trip, id=self.kwargs.get('trip_id'))
        if self.request.user in trip.members.all(): serializer.save(trip=trip)
        else: raise permissions.PermissionDenied("Not a member.")

# --- SETTINGS ---
class LeaveTripView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request, pk):
        trip = get_object_or_404(Trip, pk=pk)
        if request.user in trip.members.all(): trip.members.remove(request.user)
        if trip.members.count() == 0: trip.delete()
        return Response({"message": "Left trip successfully"}, status=status.HTTP_200_OK)

class ManageMembersView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request, pk):
        trip = get_object_or_404(Trip, pk=pk)
        if request.user not in trip.members.all(): return Response({"error": "Forbidden"}, status=403)
        try:
            trip.members.add(User.objects.get(email=request.data.get('email')))
            return Response(TripSerializer(trip).data)
        except User.DoesNotExist: return Response({"error": "User not found"}, status=404)
    def delete(self, request, pk):
        trip = get_object_or_404(Trip, pk=pk)
        if request.user not in trip.members.all(): return Response({"error": "Forbidden"}, status=403)
        try:
            trip.members.remove(User.objects.get(id=request.data.get('user_id')))
            return Response(TripSerializer(trip).data)
        except User.DoesNotExist: return Response({"error": "User not found"}, status=404)

# --- EXPENSES ---
class ExpenseCreateView(generics.CreateAPIView):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.IsAuthenticated]
    def perform_create(self, serializer):
        trip = get_object_or_404(Trip, id=self.kwargs.get('trip_id'))
        if self.request.user not in trip.members.all(): raise permissions.PermissionDenied("Not a member.")
        expense = serializer.save(trip=trip, paid_by=self.request.user)
        expense.participants.set(trip.members.all())

class SettlementView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def get(self, request, trip_id):
        trip = get_object_or_404(Trip, id=trip_id)
        expenses = trip.expenses.all()
        balances = {m.id: 0.0 for m in trip.members.all()}
        for exp in expenses:
            amt = float(exp.amount)
            count = exp.participants.count()
            if count > 0:
                balances[exp.paid_by.id] += amt
                for p in exp.participants.all(): balances[p.id] -= (amt/count)
        
        debtors = [{'id': k, 'val': v} for k, v in balances.items() if v < -0.01]
        creditors = [{'id': k, 'val': v} for k, v in balances.items() if v > 0.01]
        settlements = []
        i=0; j=0
        while i < len(debtors) and j < len(creditors):
            debt = debtors[i]; credit = creditors[j]
            amount = min(abs(debt['val']), credit['val'])
            settlements.append({
                'payer': UserSummarySerializer(User.objects.get(id=debt['id'])).data,
                'payee': UserSummarySerializer(User.objects.get(id=credit['id'])).data,
                'amount': round(amount, 2), 'currency': 'PKR'
            })
            debtors[i]['val'] += amount; creditors[j]['val'] -= amount
            if abs(debtors[i]['val']) < 0.01: i+=1
            if creditors[j]['val'] < 0.01: j+=1
        return Response(settlements)

# --- EXPLORE ---
class ListingListView(generics.ListAPIView):
    serializer_class = ListingSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        queryset = Listing.objects.all()
        listing_type = self.request.query_params.get('type')
        if listing_type and listing_type != 'all': queryset = queryset.filter(type=listing_type)
        return queryset

class BookingListCreateView(generics.ListCreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self): return Booking.objects.filter(user=self.request.user).order_by('-booking_date')
    def post(self, request, *args, **kwargs):
        listing_id = request.data.get('listing_id')
        listing = get_object_or_404(Listing, id=listing_id)
        booking = Booking.objects.create(user=request.user, listing=listing, status='confirmed')
        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)

# --- AI CHAT (HUGGING FACE INTEGRATION) ---
class AIChatView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, trip_id):
        user_msg = request.data.get('message', '')
        trip = get_object_or_404(Trip, id=trip_id)
        
        # Build Context for Mistral
        # Mistral expects a specific prompt format: <s>[INST] instruction [/INST]
        itinerary_context = ", ".join([f"{i.time}: {i.location_name}" for i in trip.itinerary.all()])
        
        system_prompt = f"""You are Safar Smart AI, a helpful travel assistant for Pakistan. 
        The user is currently on a trip titled '{trip.title}'.
        Their planned itinerary is: {itinerary_context}.
        Please provide a short, helpful response to the user's question."""

        full_prompt = f"<s>[INST] {system_prompt} \n\n User Question: {user_msg} [/INST]"

        # Call Hugging Face API
        output = query_huggingface({
            "inputs": full_prompt,
            "parameters": {"max_new_tokens": 150, "return_full_text": False}
        })

        # Process Response
        if isinstance(output, list) and len(output) > 0:
            ai_text = output[0].get('generated_text', '').strip()
        elif isinstance(output, dict) and 'error' in output:
            print(f"HF Error: {output['error']}")
            # Handle "Model Loading" error which is common on free tier
            if 'loading' in output['error']:
                ai_text = "I am waking up! Please ask me again in 20 seconds."
            else:
                ai_text = "Sorry, I am having trouble connecting right now."
        else:
            ai_text = "I couldn't understand that. Try again."

        return Response({"response": ai_text, "timestamp": "Just now"})

# --- SOS VIEW ---
class SOSCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request):
        latitude = request.data.get('latitude')
        longitude = request.data.get('longitude')
        if not latitude or not longitude:
            return Response({"error": "Location data required"}, status=400)
        
        # Create Alert
        alert = SafetyAlert.objects.create(user=request.user, latitude=latitude, longitude=longitude)
        
        # Send Push Notification to all other users
        all_users = User.objects.exclude(id=request.user.id).exclude(fcm_token__isnull=True)
        tokens = [u.fcm_token for u in all_users]
        
        if tokens:
            send_multicast_notification(
                tokens=tokens,
                title="🚨 SOS ALERT!",
                body=f"{request.user.username} needs help! Lat: {latitude}, Lng: {longitude}",
                data={"type": "sos", "alert_id": str(alert.id)}
            )
        
        return Response({"message": "SOS Alert Sent!", "id": alert.id}, status=status.HTTP_201_CREATED)