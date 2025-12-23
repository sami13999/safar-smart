// app/(auth)/login.tsx
import React, { useState } from 'react';
import { 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  View
} from 'react-native';
import { Link, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '../../components/themed-text'; 
import { ThemedView } from '../../components/themed-view';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/color';
import { useColorScheme } from '../../hooks/use-color-scheme';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signIn } = useAuth(); 
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const onLoginPress = async () => {
    if (!username || !password) {
        Alert.alert("Error", "Please fill in all fields");
        return;
    }

    setIsSubmitting(true);
    try {
      // Connects to Real Backend via AuthContext
      await signIn({ username, password });
      // Navigation is handled automatically by _layout.tsx based on userToken
    } catch (error: any) {
      console.log(error.response);
      const msg = error.response?.data?.error || "Unable to connect to server.";
      Alert.alert('Login Failed', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.keyboardView}
      >
        <ThemedView style={styles.headerContainer}>
          <Ionicons name="airplane" size={60} color={themeColors.tint} />
          <ThemedText type="title" style={styles.title}>Safar Smart</ThemedText>
        </ThemedView>

        <ThemedView style={styles.formContainer}>
          <ThemedText style={styles.label}>Username</ThemedText>
          <TextInput
            style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
            placeholder="Enter your username"
            placeholderTextColor={themeColors.icon}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <ThemedText style={styles.label}>Password</ThemedText>
          <TextInput
            style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
            placeholder="Enter your password"
            placeholderTextColor={themeColors.icon}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity 
            style={styles.forgotPassword} 
            onPress={() => router.push('/(auth)/forgot-password')}
          >
            <ThemedText style={{ color: themeColors.tint, fontWeight: '600' }}>
              Forgot Password?
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, { backgroundColor: themeColors.tint }]} 
            onPress={onLoginPress}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={themeColors.background} />
            ) : (
              <ThemedText style={styles.buttonText}>Sign In</ThemedText>
            )}
          </TouchableOpacity>

          <Link href="/(auth)/register" style={styles.link}>
            <ThemedText type="link">Don't have an account? Sign Up</ThemedText>
          </Link>
        </ThemedView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 40,
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 36,
    marginTop: 10,
  },
  formContainer: {
    width: '100%',
    backgroundColor: 'transparent',
  },
  label: {
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15, 
    fontSize: 16,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  button: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  link: {
    marginTop: 20,
    alignSelf: 'center',
  },
});