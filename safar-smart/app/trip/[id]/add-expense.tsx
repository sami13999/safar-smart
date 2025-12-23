import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';

import { ThemedText } from '../../../components/themed-text';
import { ThemedView } from '../../../components/themed-view';
import { Colors } from '../../../constants/color';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { tripService } from '../../../services/trip.service';

export default function AddExpenseScreen() {
  const { id } = useLocalSearchParams();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const handleSave = async () => {
    if (!description || !amount) {
        Alert.alert("Required", "Please enter description and amount.");
        return;
    }
    setLoading(true);
    try {
      await tripService.addExpense(Number(id), {
        description,
        amount: parseFloat(amount),
        currency: 'PKR'
      });
      router.back();
    } catch (error) {
      Alert.alert("Error", "Could not save expense.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={{marginBottom: 20}}>Add Expense</ThemedText>

      <ThemedText style={styles.label}>Description</ThemedText>
      <TextInput 
        style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
        placeholder="e.g. Dinner at Monal"
        placeholderTextColor="#888"
        value={description}
        onChangeText={setDescription}
      />

      <ThemedText style={styles.label}>Amount (PKR)</ThemedText>
      <TextInput 
        style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
        placeholder="0.00"
        placeholderTextColor="#888"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />

      <ThemedText style={{color:'#888', marginBottom: 20, fontSize: 12}}>
        * This amount will be split equally among all trip members.
      </ThemedText>

      <TouchableOpacity 
        style={[styles.btn, { backgroundColor: themeColors.tint }]} 
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.btnText}>Add Expense</ThemedText>}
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