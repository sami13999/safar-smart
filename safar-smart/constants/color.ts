// constants/color.ts
const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#f0f2f5', // Changed to a light gray for more depth
    card: '#ffffff', // Added card color
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    border: '#ddd',
    danger: '#e53935',
    warning: '#f9a825',
    success: '#43a047',
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    card: '#252A31', // Added card color
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    border: '#444',
    danger: '#f44336',
    warning: '#fdd835',
    success: '#66bb6a',
  },
};