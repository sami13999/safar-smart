import React from 'react';
import { StyleSheet, TouchableOpacity, View, FlatList } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Colors } from '../../constants/color';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { useTheme } from '../../context/ThemeContext';

const THEMES = [
  { id: 'light', label: 'Light Mode', icon: 'sunny-outline' },
  { id: 'dark', label: 'Dark Mode', icon: 'moon-outline' },
  { id: 'system', label: 'System Default', icon: 'phone-portrait-outline' },
];

export default function ThemeScreen() {
  const { themeMode, setThemeMode } = useTheme();
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const handleSelect = (mode: string) => {
    setThemeMode(mode as 'light' | 'dark' | 'system');
    // Optional: Close modal after selection
    // router.back(); 
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { borderBottomColor: themeColors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
           <Ionicons name="close" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <ThemedText type="subtitle">Appearance</ThemedText>
      </View>

      <FlatList
        data={THEMES}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.item, { borderBottomColor: themeColors.border }]}
            onPress={() => handleSelect(item.id)}
          >
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <View style={[styles.iconBox, {backgroundColor: themeColors.background}]}>
                    <Ionicons name={item.icon as any} size={22} color={themeColors.text} />
                </View>
                <ThemedText type="defaultSemiBold">{item.label}</ThemedText>
            </View>
            {themeMode === item.id && (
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
    flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 20, borderBottomWidth: 1 
  },
  backBtn: { marginRight: 15 },
  item: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 15, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth 
  },
  iconBox: {
    width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 15
  }
});