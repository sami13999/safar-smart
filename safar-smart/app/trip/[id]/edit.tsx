import React, { useState, useEffect } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ThemedText } from '../../../components/themed-text';
import { ThemedView } from '../../../components/themed-view';
import { Colors } from '../../../constants/color';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { tripService } from '../../../services/trip.service';

export default function EditTripScreen() {
  const { id } = useLocalSearchParams();
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  useEffect(() => {
    loadTrip();
  }, []);

  const loadTrip = async () => {
    try {
      const data = await tripService.getTripDetails(Number(id));
      setTitle(data.title);
    } catch (error) {
      Alert.alert('Error', 'Failed to load trip details');
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await tripService.updateTrip(Number(id), { title });
      Alert.alert("Success", "Trip updated!");
      router.back();
    } catch (error) {
      Alert.alert("Error", "Failed to update trip");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.label}>Trip Title</ThemedText>
      <TextInput 
        style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
        value={title}
        onChangeText={setTitle}
      />
      <TouchableOpacity 
        style={[styles.btn, { backgroundColor: themeColors.tint }]} 
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.btnText}>Save Changes</ThemedText>}
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  label: { marginBottom: 10, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 20, fontSize: 16 },
  btn: { padding: 15, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' }
});