import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

import { ThemedText } from '../../../components/themed-text';
import { ThemedView } from '../../../components/themed-view';
import { Colors } from '../../../constants/color';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { tripService } from '../../../services/trip.service';

export default function AddActivityScreen() {
  const { id } = useLocalSearchParams();
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [time, setTime] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const handleSave = async () => {
    if (!location) {
        Alert.alert("Required", "Please enter a location name.");
        return;
    }
    setLoading(true);
    try {
      const timeStr = time.toTimeString().split(' ')[0].substring(0, 5); // "14:30"
      await tripService.addItineraryItem(Number(id), {
        location_name: location,
        time: timeStr,
        notes: notes,
        type: 'activity'
      });
      router.back();
    } catch (error) {
      Alert.alert("Error", "Could not save activity.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={{marginBottom: 20}}>Add Activity</ThemedText>

      <ThemedText style={styles.label}>Location / Activity Name</ThemedText>
      <TextInput 
        style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
        placeholder="e.g. Visit Badshahi Mosque"
        placeholderTextColor="#888"
        value={location}
        onChangeText={setLocation}
      />

      <ThemedText style={styles.label}>Time</ThemedText>
      <TouchableOpacity 
        style={[styles.input, { borderColor: themeColors.border, justifyContent: 'center' }]}
        onPress={() => setShowPicker(true)}
      >
        <ThemedText>{time.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</ThemedText>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={time}
          mode="time"
          display="default"
          onChange={(e, date) => {
            setShowPicker(false);
            if (date) setTime(date);
          }}
        />
      )}

      <ThemedText style={styles.label}>Notes (Optional)</ThemedText>
      <TextInput 
        style={[styles.input, { color: themeColors.text, borderColor: themeColors.border, height: 80 }]}
        placeholder="e.g. Bring tickets, wear comfy shoes"
        placeholderTextColor="#888"
        multiline
        value={notes}
        onChangeText={setNotes}
      />

      <TouchableOpacity 
        style={[styles.btn, { backgroundColor: themeColors.tint }]} 
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.btnText}>Save Activity</ThemedText>}
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 50 },
  label: { marginBottom: 8, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 10, padding: 15, marginBottom: 20, fontSize: 16 },
  btn: { padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});