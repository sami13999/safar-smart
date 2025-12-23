import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, FlatList, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Colors } from '../../constants/color';
import { useColorScheme } from '../../hooks/use-color-scheme';

const CURRENCIES = [
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
];

export default function CurrencyScreen() {
  const [selected, setSelected] = useState('PKR');
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const handleSelect = (code: string) => {
    setSelected(code);
    setTimeout(() => router.back(), 300);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { borderBottomColor: themeColors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
           <Ionicons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <ThemedText type="subtitle">Currency</ThemedText>
      </View>

      <FlatList
        data={CURRENCIES}
        keyExtractor={item => item.code}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.item, { borderBottomColor: themeColors.border }]}
            onPress={() => handleSelect(item.code)}
          >
             <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <View style={[styles.symbolBox, {backgroundColor: themeColors.tint + '20'}]}>
                    <ThemedText style={{color: themeColors.tint, fontWeight: 'bold'}}>{item.symbol}</ThemedText>
                </View>
                <View>
                    <ThemedText type="defaultSemiBold">{item.code}</ThemedText>
                    <ThemedText style={{color: '#888'}}>{item.name}</ThemedText>
                </View>
            </View>
            {selected === item.code && (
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
    padding: 15, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth 
  },
  symbolBox: {
    width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 15
  }
});