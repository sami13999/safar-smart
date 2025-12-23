import React, { useState } from 'react';
import { StyleSheet, ScrollView, Alert, Share, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { ThemedText } from '../../../components/themed-text';
import { ThemedView } from '../../../components/themed-view';
import { OptionRow } from '../../../components/option-row';
import { Colors } from '../../../constants/color';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { tripService } from '../../../services/trip.service';

export default function TripSettingsScreen() {
  const { id } = useLocalSearchParams();
  const [leaving, setLeaving] = useState(false);
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const handleShare = async () => {
    try {
      const trip = await tripService.getTripDetails(Number(id));
      const message = `Join my trip: ${trip.title}!`;
      await Share.share({ message });
    } catch (error) {
      Alert.alert("Error", "Could not share trip.");
    }
  };

  // --- FIX: Robust Leave Handler ---
  const handleLeaveTrip = () => {
    Alert.alert(
      "Leave Trip", 
      "Are you sure? You will lose access.", 
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Leave", 
          style: "destructive", 
          onPress: async () => {
            setLeaving(true);
            try {
              // Call the permissive backend endpoint
              await tripService.leaveTrip(Number(id));
              
              // Force navigation back to Tabs
              // We use a timeout to ensure the UI updates smoothly
              setTimeout(() => {
                  router.dismissAll();
                  router.replace('/(tabs)/trips');
                  Alert.alert("Success", "You left the trip.");
              }, 500);
              
            } catch (error: any) {
              console.log("Leave error:", error.response?.data || error);
              setLeaving(false);
              // Even if it fails, if the error is 404 (trip gone), we should go back
              if (error.response?.status === 404) {
                  router.replace('/(tabs)/trips');
              } else {
                  Alert.alert("Error", "Could not leave trip. Please check your connection.");
              }
            }
          } 
        }
      ]
    );
  };

  if (leaving) {
    return (
        <ThemedView style={[styles.container, { justifyContent: 'center', alignItems: 'center'}]}>
            <ActivityIndicator size="large" color={themeColors.danger} />
            <ThemedText style={{marginTop: 20}}>Leaving trip...</ThemedText>
        </ThemedView>
    )
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <ThemedText style={styles.header}>TRIP SETTINGS</ThemedText>
      
      <ThemedView type="card" style={styles.card}>
        <OptionRow 
          label="Edit Trip Details" 
          icon="create-outline" 
          onPress={() => router.push(`/trip/${id}/edit`)} 
        />
        <OptionRow 
          label="Manage Members" 
          icon="people-outline" 
          onPress={() => router.push(`/trip/${id}/members`)} 
        />
        <OptionRow 
          label="Share Itinerary" 
          icon="share-social-outline" 
          onPress={handleShare} 
        />
      </ThemedView>

      <ThemedText style={styles.header}>DANGER ZONE</ThemedText>
      <ThemedView type="card" style={styles.card}>
         <OptionRow 
          label="Leave Trip" 
          icon="exit-outline" 
          isDestructive
          onPress={handleLeaveTrip} 
        />
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 13, fontWeight: '600', color: '#888', marginBottom: 10, marginLeft: 10, marginTop: 20 },
  card: { borderRadius: 12, paddingLeft: 16, paddingRight: 16 },
});