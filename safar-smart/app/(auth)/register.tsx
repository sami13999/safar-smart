// app/(auth)/register.tsx
import React, { useState } from 'react';
import { 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator 
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/color';
import { useColorScheme } from '../../hooks/use-color-scheme';

export default function RegisterScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signUp } = useAuth();
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const onRegisterPress = async () => {
    if (!username || !email || !password) {
        Alert.alert("Error", "Please fill in all fields");
        return;
    }

    setIsSubmitting(true);
    try {
      // Connects to Backend Register View
      await signUp({ username, email, password });
      Alert.alert('Success', 'Account created successfully!');
    } catch (error: any) {
      // Extract specific error from Django (e.g. username taken)
      let msg = 'Could not create account.';
      if (error.response?.data) {
          // If Django returns { username: ["This field is required."] }
          const keys = Object.keys(error.response.data);
          if (keys.length > 0) {
              msg = `${keys[0]}: ${error.response.data[keys[0]]}`;
          }
      }
      Alert.alert('Registration Failed', msg);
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
          <Ionicons name="person-add" size={50} color={themeColors.tint} />
          <ThemedText type="title" style={styles.title}>Create Account</ThemedText>
        </ThemedView>

        <ThemedView style={styles.formContainer}>
          <ThemedText style={styles.label}>Username</ThemedText>
          <TextInput
            style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
            placeholder="Choose a unique username"
            placeholderTextColor={themeColors.icon}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <ThemedText style={styles.label}>Email</ThemedText>
          <TextInput
            style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
            placeholder="Enter your email"
            placeholderTextColor={themeColors.icon}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <ThemedText style={styles.label}>Password</ThemedText>
          <TextInput
            style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
            placeholder="Create a strong password"
            placeholderTextColor={themeColors.icon}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity 
            style={[styles.button, { backgroundColor: themeColors.tint }]} 
            onPress={onRegisterPress}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={themeColors.background} />
            ) : (
              <ThemedText style={styles.buttonText}>Sign Up</ThemedText>
            )}
          </TouchableOpacity>

          <Link href="/(auth)/login" style={styles.link}>
            <ThemedText type="link">Already have an account? Log In</ThemedText>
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
    marginBottom: 20,
    fontSize: 16,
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