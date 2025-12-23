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
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '../../components/themed-text'; 
import { ThemedView } from '../../components/themed-view';
import { Colors } from '../../constants/color';
import { useColorScheme } from '../../hooks/use-color-scheme';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const onResetPress = async () => {
    if (!email) {
      Alert.alert('Required', 'Please enter your registered email address.');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API Call
    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Check your inbox', 
        'If an account exists for this email, we have sent password reset instructions.',
        [{ text: 'Back to Login', onPress: () => router.back() }]
      );
    }, 2000);
  };

  return (
    <ThemedView style={styles.container}>
      <TouchableOpacity 
        onPress={() => router.back()} 
        style={[styles.backButton, { top: Platform.OS === 'android' ? 40 : 60 }]}
      >
        <Ionicons name="arrow-back" size={24} color={themeColors.text} />
      </TouchableOpacity>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.keyboardView}
      >
        <View style={styles.headerContainer}>
          <Ionicons name="lock-open" size={60} color={themeColors.tint} />
          <ThemedText type="title" style={styles.title}>Forgot Password?</ThemedText>
          <ThemedText style={styles.subtitle}>
            Enter your email address and we'll send you a link to reset your password.
          </ThemedText>
        </View>

        <ThemedView style={styles.formContainer}>
          <ThemedText style={styles.label}>Email Address</ThemedText>
          <TextInput
            style={[styles.input, { color: themeColors.text, borderColor: themeColors.border }]}
            placeholder="e.g. user@example.com"
            placeholderTextColor={themeColors.icon}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TouchableOpacity 
            style={[styles.button, { backgroundColor: themeColors.tint }]} 
            onPress={onResetPress}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={themeColors.background} />
            ) : (
              <ThemedText style={styles.buttonText}>Send Reset Link</ThemedText>
            )}
          </TouchableOpacity>
        </ThemedView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
    padding: 10,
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
    fontSize: 28,
    marginTop: 20,
    marginBottom: 10,
  },
  subtitle: {
    textAlign: 'center',
    color: '#888',
    paddingHorizontal: 20,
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
});