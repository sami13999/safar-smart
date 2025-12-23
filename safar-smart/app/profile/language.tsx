import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, FlatList, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Colors } from '../../constants/color';
import { useColorScheme } from '../../hooks/use-color-scheme';

const LANGUAGES = [
  { id: 'en', name: 'English', native: 'English' },
  { id: 'ur', name: 'Urdu', native: 'اردو' },
];

export default function LanguageScreen() {
  // In a real app, this state would come from a global Context
  const [selected, setSelected] = useState('en'); 
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const handleSelect = (id: string) => {
    setSelected(id);
    // Logic to update app language would go here
    setTimeout(() => router.back(), 300); // Go back after selection
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { borderBottomColor: themeColors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
           <Ionicons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <ThemedText type="subtitle">Language</ThemedText>
      </View>

      <FlatList
        data={LANGUAGES}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.item, { borderBottomColor: themeColors.border }]}
            onPress={() => handleSelect(item.id)}
          >
            <View>
              <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
              <ThemedText style={{color: '#888'}}>{item.native}</ThemedText>
            </View>
            {selected === item.id && (
              <Ionicons name="checkmark-circle" size={24} color={themeColors.tint} />
            )}
          </TouchableOpacity>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, borderBottomWidth: 1 
  },
  backBtn: { marginRight: 15 },
  item: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, borderBottomWidth: StyleSheet.hairlineWidth 
  }
});