import React, { useState, useCallback } from 'react';
import { 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  RefreshControl,
  View,
  Image // Import Image component
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Colors } from '../../constants/color';
import { tripService } from '../../services/trip.service';
import { Trip } from '../../types';

// --- Data Hook ---
const useTripData = () => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTrips = useCallback(async () => {
    try {
      if (!refreshing) setLoading(true);
      const data = await tripService.getMyTrips();
      setTrips(data);
    } catch (error: any) {
      console.log('Fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [refreshing]);

  useFocusEffect(
    useCallback(() => {
      fetchTrips();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchTrips();
  };

  return { trips, loading, refreshing, onRefresh };
};

// --- UI Component: Trip Card ---
const TripCard: React.FC<{ trip: Trip }> = ({ trip }) => {
  const colorScheme = 'light'; // Force light for consistency or use hook
  const themeColors = Colors[colorScheme];

  const navigateToTrip = () => {
    router.push(`/trip/${trip.id}`);
  };

  const memberCount = trip.members ? trip.members.length : 1;
  const statusIcon = trip.is_completed ? 'checkmark-circle' : 'time-outline';
  const statusColor = trip.is_completed ? themeColors.success : themeColors.warning;

  return (
    <ThemedView type="card" style={styles.card}>
      <TouchableOpacity onPress={navigateToTrip} activeOpacity={0.9}>
        
        {/* FIX: Show Image if available, otherwise show Placeholder */}
        {trip.image ? (
            <Image 
                source={{ uri: trip.image }} 
                style={styles.cardImage} 
                resizeMode="cover"
            />
        ) : (
            <View style={[styles.cardPlaceholder, {backgroundColor: themeColors.border}]}>
                <Ionicons name="map" size={40} color={themeColors.icon} />
            </View>
        )}
        
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <ThemedText type="subtitle" style={{ flex: 1 }}>{trip.title}</ThemedText>
            <Ionicons name={statusIcon} size={20} color={statusColor} />
          </View>
          <ThemedText type="caption" style={styles.dateText}>
            {trip.start_date} to {trip.end_date}
          </ThemedText>
          <View style={styles.footer}>
            <ThemedText type="defaultSemiBold" style={styles.memberText}>
              {memberCount} {memberCount === 1 ? 'Traveler' : 'Travelers'}
            </ThemedText>
            <Ionicons name="chevron-forward" size={18} color={themeColors.icon} />
          </View>
        </View>
      </TouchableOpacity>
    </ThemedView>
  );
};

export default function TripsScreen() {
  const { trips, loading, refreshing, onRefresh } = useTripData();
  const colorScheme = 'light';
  const themeColors = Colors[colorScheme];

  if (loading && !refreshing && trips.length === 0) {
    return (
        <ThemedView style={styles.centeredContainer}>
            <ActivityIndicator size="large" color={themeColors.tint} />
            <ThemedText style={{marginTop: 10}}>Loading your trips...</ThemedText>
        </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={trips}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <TripCard trip={item} />}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={themeColors.tint} />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="airplane-outline" size={60} color={themeColors.icon} />
            <ThemedText style={{ marginTop: 20, fontSize: 18 }}>No trips found.</ThemedText>
            <ThemedText type="caption" style={{marginTop: 5, textAlign: 'center'}}>
              Tap the + button to plan your first adventure!
            </ThemedText>
          </View>
        )}
      />

      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: themeColors.tint }]} 
        onPress={() => router.push('/modal')}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centeredContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', padding: 40 },
  listContent: { padding: 15, paddingBottom: 100 },
  card: {
    marginBottom: 15, borderRadius: 12, overflow: 'hidden', 
    borderWidth: 1, borderColor: 'rgba(150,150,150,0.1)'
  },
  cardImage: {
    height: 150, width: '100%',
  },
  cardPlaceholder: {
    height: 120, width: '100%', justifyContent: 'center', alignItems: 'center',
  },
  cardContent: { padding: 15 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  dateText: { marginBottom: 10, color: '#888' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 },
  memberText: { fontSize: 14 },
  fab: {
    position: 'absolute', width: 60, height: 60, alignItems: 'center', justifyContent: 'center',
    right: 20, bottom: 30, borderRadius: 30, elevation: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84,
  },
});