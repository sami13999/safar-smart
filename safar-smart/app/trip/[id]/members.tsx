import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../../../components/themed-text';
import { ThemedView } from '../../../components/themed-view';
import { Colors } from '../../../constants/color';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { tripService } from '../../../services/trip.service';
import { Traveler } from '../../../types';

export default function ManageMembersScreen() {
  const { id } = useLocalSearchParams();
  const [members, setMembers] = useState<Traveler[]>([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  useEffect(() => { loadMembers(); }, []);

  const loadMembers = async () => {
    try {
      const data = await tripService.getTripDetails(Number(id));
      setMembers(data.members);
    } catch (e) { Alert.alert('Error', 'Could not load members'); }
  };

  const handleAdd = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const updatedTrip = await tripService.addMember(Number(id), email);
      setMembers(updatedTrip.members);
      setEmail('');
      Alert.alert("Success", "Member added!");
    } catch (error) {
      Alert.alert("Error", "User not found or connection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      {/* Add Member Input */}
      <View style={styles.inputRow}>
        <TextInput 
          style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
          placeholder="Enter email to invite..."
          placeholderTextColor={themeColors.icon}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: themeColors.tint }]} onPress={handleAdd} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="add" size={24} color="#fff" />}
        </TouchableOpacity>
      </View>

      <ThemedText style={styles.header}>Current Members ({members.length})</ThemedText>
      
      <FlatList 
        data={members}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={[styles.memberRow, { borderBottomColor: themeColors.border }]}>
            <View style={[styles.avatar, { backgroundColor: themeColors.tint }]}>
              <ThemedText style={{color:'#fff', fontWeight:'bold'}}>{item.username[0].toUpperCase()}</ThemedText>
            </View>
            <View>
              <ThemedText type="defaultSemiBold">{item.username}</ThemedText>
              <ThemedText style={{color:'#888', fontSize:12}}>{item.email}</ThemedText>
            </View>
          </View>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  inputRow: { flexDirection: 'row', marginBottom: 20 },
  input: { flex: 1, borderWidth: 1, borderRadius: 8, padding: 12, marginRight: 10 },
  addBtn: { width: 50, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  header: { marginBottom: 15, fontWeight: '600', color: '#888' },
  memberRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  avatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 12 }
});