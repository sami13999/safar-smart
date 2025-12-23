import React, { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Switch } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Colors } from '../../constants/color';
import { useColorScheme } from '../../hooks/use-color-scheme';

export default function NotificationScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  // Mock State
  const [tripAlerts, setTripAlerts] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [promotions, setPromotions] = useState(false);

  const ToggleRow = ({ label, value, onValueChange }: any) => (
    <View style={[styles.row, { borderBottomColor: themeColors.border }]}>
        <ThemedText style={{fontSize: 16}}>{label}</ThemedText>
        <Switch 
            value={value} 
            onValueChange={onValueChange}
            trackColor={{ false: '#767577', true: themeColors.tint }}
            thumbColor={'#f4f3f4'}
        />
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { borderBottomColor: themeColors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
           <Ionicons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <ThemedText type="subtitle">Notifications</ThemedText>
      </View>

      <View style={styles.content}>
        <ThemedText style={styles.sectionTitle}>Trip Updates</ThemedText>
        <ToggleRow label="Itinerary Changes" value={tripAlerts} onValueChange={setTripAlerts} />
        <ToggleRow label="Expense Alerts" value={tripAlerts} onValueChange={setTripAlerts} />

        <ThemedText style={styles.sectionTitle}>Safety</ThemedText>
        <ToggleRow label="SOS Alerts (Critical)" value={securityAlerts} onValueChange={() => {}} /> 
        {/* Force True for safety? or allow toggle with warning */}
        
        <ThemedText style={styles.sectionTitle}>General</ThemedText>
        <ToggleRow label="Tips & Promotions" value={promotions} onValueChange={setPromotions} />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, borderBottomWidth: 1 
  },
  backBtn: { marginRight: 15 },
  content: { padding: 20 },
  sectionTitle: {
    color: '#888', fontWeight: 'bold', marginTop: 20, marginBottom: 10, fontSize: 13
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 15, borderBottomWidth: StyleSheet.hairlineWidth
  }
});