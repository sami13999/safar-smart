// app/trip/[id]/index.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { 
  StyleSheet, 
  ActivityIndicator, 
  TouchableOpacity, 
  ScrollView, 
  View,
  Alert
} from 'react-native';
import { useLocalSearchParams, router, Stack, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Relative Imports
import { ThemedText } from '../../../components/themed-text';
import { ThemedView } from '../../../components/themed-view';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { Colors } from '../../../constants/color';
import { tripService } from '../../../services/trip.service';
import { Trip } from '../../../types';

export default function TripDashboard() {
  const { id } = useLocalSearchParams(); // Get ID from URL
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const fetchTripDetails = useCallback(async () => {
    try {
      if (id) {
        const data = await tripService.getTripDetails(Number(id));
        setTrip(data);
      }
    } catch (error) {
      console.error('Error fetching trip details:', error);
      Alert.alert('Error', 'Could not load trip details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Re-fetch data when the screen comes into focus (e.g. after adding an expense)
  useFocusEffect(
    useCallback(() => {
      fetchTripDetails();
    }, [fetchTripDetails])
  );

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color={themeColors.tint} />
      </ThemedView>
    );
  }

  if (!trip) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Trip not found.</ThemedText>
      </ThemedView>
    );
  }

  // --- Quick Navigation Buttons ---
  const DashboardButton = ({ title, icon, route, color }: any) => (
    <ThemedView type="card" style={styles.gridItemContainer}>
      <TouchableOpacity 
        style={styles.gridItem}
        onPress={() => router.push(`/trip/${trip.id}/${route}`)}
      >
        <Ionicons name={icon} size={30} color={color || themeColors.tint} />
        <ThemedText style={styles.gridText}>{title}</ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );

  return (
    <>
    {/* Use Stack.Screen to dynamically set the header title */}
    <Stack.Screen options={{ title: trip.title }} />
    <ScrollView style={styles.container}>
      
      {/* Header Info */}
      <ThemedView type="card" style={styles.headerSection}>
        <ThemedText style={styles.dateText}>
          <Ionicons name="calendar-outline" size={16} color={themeColors.icon} /> {trip.start_date} to {trip.end_date}
        </ThemedText>
        
        {/* Members Preview */}
        <View style={styles.membersContainer}>
          <Ionicons name="people-outline" size={18} color={themeColors.text} />
          <ThemedText style={styles.membersText}>
            {trip.members.map(m => m.username).join(', ')}
          </ThemedText>
        </View>
      </ThemedView>

      {/* Dashboard Grid */}
      <ThemedText type="subtitle" style={styles.sectionTitle}>Manage Trip</ThemedText>
      
      <View style={styles.gridContainer}>
        <DashboardButton 
          title="Itinerary" 
          icon="map-outline" 
          route="itinerary" 
          color={themeColors.tint}
        />

        <DashboardButton 
          title="Expenses" 
          icon="wallet-outline" 
          route="expenses" 
          color={themeColors.success}
        />
        
        <DashboardButton 
          title="AI Assistant" 
          icon="chatbubbles-outline" 
          route="chat" 
          color="#2196F3"
        />

        <DashboardButton 
          title="Settings" 
          icon="settings-outline" 
          route="settings" 
          color={themeColors.icon}
        />
      </View>
    </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerSection: {
    padding: 20,
    margin: 15,
    borderRadius: 12,
  },
  dateText: {
    fontSize: 16,
    color: '#888',
  },
  membersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
  },
  membersText: {
    marginLeft: 10,
    fontWeight: '600',
    flexShrink: 1, // Allow text to wrap
  },
  sectionTitle: {
    paddingHorizontal: 20,
    marginBottom: 10,
    marginTop: 10,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
  },
  gridItemContainer: {
    width: '50%',
    padding: 5,
  },
  gridItem: {
    aspectRatio: 1.2,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  gridText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
  },
});