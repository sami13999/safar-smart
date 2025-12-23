// components/themed-view.tsx
import { View, type ViewProps } from 'react-native';
// FIX: Use relative import
import { useThemeColor } from '../hooks/use-theme-color';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  // Added a 'type' prop for card styling
  type?: 'default' | 'card'; 
};

export function ThemedView({ 
  style, 
  lightColor, 
  darkColor, 
  type = 'default',
  ...otherProps 
}: ThemedViewProps) {
  const backgroundColor = useThemeColor(
    { light: lightColor, dark: darkColor }, 
    type === 'card' ? 'card' : 'background'
  );

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}