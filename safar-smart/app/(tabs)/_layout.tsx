// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 

// --- RELATIVE IMPORTS ---
import { HapticTab } from '../../components/haptic-tab';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { Colors } from '../../constants/color'; 

export default function TabLayout() {
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];
  
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: themeColors.tint,
        tabBarInactiveTintColor: themeColors.icon,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: themeColors.card,
          borderTopColor: themeColors.border,
          // Fix for some Android devices hiding the bar
          height: Platform.OS === 'android' ? 60 : undefined,
          paddingBottom: Platform.OS === 'android' ? 10 : undefined,
        },
        headerStyle: {
          backgroundColor: themeColors.card,
        },
        headerTintColor: themeColors.text,
        headerShown: true, // Default to showing headers
      }}>
      
      {/* 1. Home Tab */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitle: 'Safar Smart Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons size={28} name={focused ? 'grid' : 'grid-outline'} color={color} />
          ),
        }}
      />

      {/* 2. Explore Tab [NEW - Feature 1.6 & Revenue] */}
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          headerShown: false, // Explore screen has its own custom header
          tabBarIcon: ({ color, focused }) => (
            <Ionicons size={28} name={focused ? 'compass' : 'compass-outline'} color={color} />
          ),
        }}
      />

      {/* 3. Trips Tab [Feature 1.4] */}
      <Tabs.Screen
        name="trips"
        options={{
          title: 'My Trips',
          headerTitle: 'Your Travel Plans',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons size={28} name={focused ? 'map' : 'map-outline'} color={color} />
          ),
        }}
      />

      {/* 4. Safety Tab [Feature 1.12] */}
      <Tabs.Screen
        name="safety"
        options={{
          title: 'SOS',
          headerTitle: 'Emergency SOS',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons size={28} name={focused ? 'shield-checkmark' : 'shield-outline'} color={color} />
          ),
          tabBarActiveTintColor: themeColors.danger, // SOS button is distinct red
        }}
      />

      {/* 5. Profile Tab [Feature 1.1] */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          headerTitle: 'Your Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons size={28} name={focused ? 'person' : 'person-outline'} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}