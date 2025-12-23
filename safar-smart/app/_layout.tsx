import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router'; 
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useEffect } from 'react'; 
import { ActivityIndicator, View, StyleSheet } from 'react-native';

// Relative Imports
import { useColorScheme } from '../hooks/use-color-scheme';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext'; 
import { Colors } from '../constants/color'; 
// [NEW] Import Notification Service
import { notificationService } from '../services/notification.service';

function RootLayoutNav() {
  const { userToken, isLoading } = useAuth();
  const colorScheme = useColorScheme();
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  const theme = useMemo(() => {
    const navTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...navTheme,
      colors: {
        ...navTheme.colors,
        background: Colors[colorScheme].background,
        text: Colors[colorScheme].text,
        card: Colors[colorScheme].card,
        primary: Colors[colorScheme].tint,
        border: Colors[colorScheme].border,
      },
    };
  }, [colorScheme]);

  // --- AUTH PROTECTION ---
  useEffect(() => {
    if (!rootNavigationState?.key) return;
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!userToken && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (userToken && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [userToken, segments[0], isLoading, rootNavigationState?.key]);

  // --- [NEW] NOTIFICATION REGISTRATION ---
  useEffect(() => {
    if (userToken) {
        // Register device for push notifications
        notificationService.registerForPushNotificationsAsync().then(token => {
            if (token) {
                // Send token to backend so this user can receive messages
                notificationService.sendTokenToBackend(token);
            }
        });
    }
  }, [userToken]);

  return (
    <NavigationThemeProvider value={theme}>
      <View style={{ flex: 1 }}>
        <Stack>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} /> 
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="trip/[id]" options={{ headerShown: false }} />
          <Stack.Screen 
            name="modal" 
            options={{ 
              presentation: 'modal', 
              title: 'Create New Trip',
              headerShown: false, 
            }} 
          />
          <Stack.Screen name="profile/theme" options={{ presentation: 'modal', title: 'App Appearance' }} />
          <Stack.Screen name="+not-found" />
        </Stack>

        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={Colors.light.tint} />
          </View>
        )}
      </View>
      
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <RootLayoutNav />
      </ThemeProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject, 
    backgroundColor: '#ffffff', 
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
});