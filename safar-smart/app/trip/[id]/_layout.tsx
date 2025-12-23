import { Stack } from 'expo-router';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { Colors } from '../../../constants/color';

export default function TripLayout() {
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: themeColors.card },
        headerTintColor: themeColors.text,
        headerTitleStyle: { fontWeight: 'bold' },
        headerShadowVisible: false,
        headerBackTitleVisible: false,
      }}
    >
      {/* --- Existing Screens --- */}
      <Stack.Screen name="index" options={{ title: 'Trip Dashboard' }} />
      <Stack.Screen name="itinerary" options={{ title: 'Itinerary' }} />
      <Stack.Screen name="expenses" options={{ title: 'Expenses' }} />
      <Stack.Screen name="chat" options={{ title: 'AI Assistant' }} />
      <Stack.Screen name="settings" options={{ title: 'Trip Settings' }} />
      
      {/* --- NEW SCREENS (Must be INSIDE the Stack) --- */}
      <Stack.Screen name="edit" options={{ title: 'Edit Trip' }} />
      <Stack.Screen name="members" options={{ title: 'Manage Members' }} />

      {/* --- Modals --- */}
      <Stack.Screen 
        name="add-activity" 
        options={{ 
          presentation: 'modal', 
          headerShown: false, 
        }} 
      />
      <Stack.Screen 
        name="add-expense" 
        options={{ 
          presentation: 'modal', 
          headerShown: false, 
        }} 
      />
    </Stack> 
  ); // <--- The closing Stack tag is here, wrapping EVERYTHING
}