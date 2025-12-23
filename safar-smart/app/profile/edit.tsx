import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, Alert, Image, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Colors } from '../../constants/color';
import { userService } from '../../services/user.service';
import { SERVER_URL } from '../../constants/config';
import { UserProfile } from '../../types';

export default function EditProfileScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [username, setUsername] = useState('');
  const [travelStyle, setTravelStyle] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await userService.getProfile();
      setUserData(data);
      setUsername(data.username);
      setTravelStyle(data.travel_style);
    } catch (e) {
      console.log(e);
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      uploadAvatar(result.assets[0].uri);
    }
  };

  const uploadAvatar = async (uri: string) => {
    setLoading(true);
    try {
      await userService.uploadAvatar(uri);
      loadProfile(); 
      Alert.alert("Success", "Profile picture updated!");
    } catch (e) {
      Alert.alert("Error", "Failed to upload image.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!username.trim()) {
      Alert.alert("Error", "Username cannot be empty");
      return;
    }

    setLoading(true);
    try {
      // Build payload
      const payload: any = { 
        username, 
        travel_style: travelStyle as any 
      };
      
      // Only send password if user typed one
      if (password.length > 0) {
        if (password.length < 5) {
            Alert.alert("Error", "Password must be at least 5 characters");
            setLoading(false);
            return;
        }
        payload.password = password;
      }

      await userService.updateProfile(payload);
      Alert.alert("Success", "Profile updated!", [{ text: "OK", onPress: () => router.back() }]);
    } catch (e) {
      Alert.alert("Error", "Could not update profile. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const getAvatarUrl = () => {
    if (!userData?.avatar) return 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
    if (userData.avatar.startsWith('http')) return userData.avatar;
    return `${SERVER_URL}${userData.avatar}`;
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={pickImage} style={styles.avatarWrapper}>
             <Image source={{ uri: getAvatarUrl() }} style={styles.avatar} />
             <View style={styles.camIcon}>
               <Ionicons name="camera" size={20} color="#fff" />
             </View>
          </TouchableOpacity>
          <ThemedText style={{marginTop: 10, color: '#888'}}>Tap to change photo</ThemedText>
        </View>

        <View style={styles.form}>
          <ThemedText type="subtitle">Username</ThemedText>
          <TextInput 
            style={styles.input} 
            value={username} 
            onChangeText={setUsername} 
            placeholder="Enter username"
          />

          <ThemedText type="subtitle" style={{marginTop: 20}}>Change Password</ThemedText>
          <TextInput 
            style={styles.input} 
            value={password} 
            onChangeText={setPassword} 
            secureTextEntry 
            placeholder="New password (leave empty to keep current)"
          />

          <ThemedText type="subtitle" style={{marginTop: 20}}>Travel Style</ThemedText>
          <View style={styles.chipRow}>
             {['budget', 'luxury', 'adventure'].map(style => (
               <TouchableOpacity 
                 key={style}
                 style={[styles.chip, travelStyle === style && { backgroundColor: Colors.light.tint }]}
                 onPress={() => setTravelStyle(style)}
               >
                 <ThemedText style={{color: travelStyle === style ? '#fff' : '#000', textTransform: 'capitalize'}}>
                   {style}
                 </ThemedText>
               </TouchableOpacity>
             ))}
          </View>

          <TouchableOpacity 
            style={styles.saveBtn} 
            onPress={handleSave} 
            disabled={loading}
          >
             {loading ? <ActivityIndicator color="#fff" /> : <ThemedText style={{color: '#fff', fontWeight: 'bold'}}>Save Changes</ThemedText>}
          </TouchableOpacity>
        </View>
        <View style={{height: 50}} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { alignItems: 'center', marginBottom: 30, marginTop: 20 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#ddd' },
  camIcon: { 
    position: 'absolute', bottom: 0, right: 0, backgroundColor: Colors.light.tint, 
    padding: 8, borderRadius: 20, borderWidth: 3, borderColor: '#fff' 
  },
  form: { marginTop: 10 },
  input: { 
    borderWidth: 1, borderColor: '#ccc', borderRadius: 8, 
    padding: 12, fontSize: 16, marginTop: 8, backgroundColor: '#f9f9f9' 
  },
  chipRow: { flexDirection: 'row', marginTop: 10, gap: 10 },
  chip: { 
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, 
    backgroundColor: '#eee', borderWidth: 1, borderColor: '#ddd' 
  },
  saveBtn: { 
    backgroundColor: Colors.light.tint, padding: 15, borderRadius: 10, 
    alignItems: 'center', marginTop: 40 
  }
});