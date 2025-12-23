import React, { useState, useCallback } from 'react';
import { StyleSheet, FlatList, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '../../../components/themed-text';
import { ThemedView } from '../../../components/themed-view';
import { Colors } from '../../../constants/color';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { tripService } from '../../../services/trip.service';
import { ItineraryItem } from '../../../types';

export default function ItineraryScreen() {
  const { id } = useLocalSearchParams();
  const [items, setItems] = useState<ItineraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  useFocusEffect(
    useCallback(() => {
      loadItinerary();
    }, [])
  );

  const loadItinerary = async () => {
    try {
      const trip = await tripService.getTripDetails(Number(id));
      // Sort items by time
      const sorted = trip.itinerary.sort((a: any, b: any) => 
        a.time.localeCompare(b.time)
      );
      setItems(sorted);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: ItineraryItem }) => (
    <View style={styles.timelineItem}>
      <View style={styles.timeContainer}>
        <ThemedText style={styles.timeText}>{item.time.slice(0, 5)}</ThemedText>
      </View>
      <View style={[styles.dotLine, { backgroundColor: themeColors.border }]}>
        <View style={[styles.dot, { backgroundColor: themeColors.tint }]} />
      </View>
      <ThemedView type="card" style={styles.card}>
        <ThemedText type="defaultSemiBold">{item.location_name}</ThemedText>
        {item.notes ? <ThemedText style={styles.notes}>{item.notes}</ThemedText> : null}
      </ThemedView>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color={themeColors.tint} style={{marginTop: 50}} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <ThemedText style={{textAlign: 'center', marginTop: 50, color: '#888'}}>
              No activities planned yet.
            </ThemedText>
          }
        />
      )}

      {/* Floating Add Button */}
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: themeColors.tint }]} 
        onPress={() => router.push(`/trip/${id}/add-activity`)}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 20 },
  timelineItem: { flexDirection: 'row', marginBottom: 20 },
  timeContainer: { width: 50, alignItems: 'flex-end', marginRight: 10, paddingTop: 10 },
  timeText: { fontWeight: 'bold', color: '#888' },
  dotLine: { width: 2, marginRight: 15, alignItems: 'center', position: 'relative' },
  dot: { width: 10, height: 10, borderRadius: 5, position: 'absolute', top: 15, left: -4 },
  card: { flex: 1, padding: 15, borderRadius: 12 },
  notes: { marginTop: 5, color: '#666', fontSize: 12 },
  fab: {
    position: 'absolute', right: 20, bottom: 30, width: 60, height: 60, borderRadius: 30,
    justifyContent: 'center', alignItems: 'center', elevation: 5
  }
});