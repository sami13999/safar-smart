// components/option-row.tsx
import React from 'react';
import { StyleSheet, TouchableOpacity, View, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from './themed-text';
import { Colors } from '../constants/color';
import { useColorScheme } from '../hooks/use-color-scheme';

interface OptionRowProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  isDestructive?: boolean;
  value?: string;
  isSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (val: boolean) => void;
}

export function OptionRow({ 
  label, 
  icon, 
  onPress, 
  isDestructive, 
  value,
  isSwitch,
  switchValue,
  onSwitchChange
}: OptionRowProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];
  const color = isDestructive ? themeColors.danger : themeColors.text;

  return (
    <TouchableOpacity 
      style={[styles.container, { borderBottomColor: themeColors.border }]} 
      onPress={onPress}
      disabled={isSwitch} // If it's a switch, the touch is handled by the switch itself usually, or we can allow row tap
    >
      <View style={styles.leftContent}>
        <View style={[styles.iconBox, { backgroundColor: isDestructive ? '#ffebee' : themeColors.background }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <ThemedText style={[styles.label, { color }]}>{label}</ThemedText>
      </View>

      <View style={styles.rightContent}>
        {isSwitch ? (
          <Switch 
            value={switchValue} 
            onValueChange={onSwitchChange} 
            trackColor={{ false: '#767577', true: themeColors.tint }}
            thumbColor={'#f4f3f4'}
          />
        ) : (
          <>
            {value && <ThemedText style={styles.value}>{value}</ThemedText>}
            <Ionicons name="chevron-forward" size={16} color={themeColors.icon} />
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  value: {
    marginRight: 8,
    color: '#888',
    fontSize: 14,
  },
});