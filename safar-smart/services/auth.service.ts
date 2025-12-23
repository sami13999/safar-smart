import * as SecureStore from 'expo-secure-store';
import api from './api'; 
import { ENDPOINTS } from '../constants/config';
import { UserProfile } from '../types';

interface AuthResponse {
  token: string;
  user: UserProfile;
}

export const authService = {
  async login(data: any) {
    const response = await api.post<AuthResponse>(ENDPOINTS.AUTH.LOGIN, data);
    if (response.data.token) {
      await SecureStore.setItemAsync('userToken', response.data.token);
    }
    return response.data;
  },

  async register(data: any) {
    const response = await api.post<AuthResponse>(ENDPOINTS.AUTH.REGISTER, data);
    if (response.data.token) {
      await SecureStore.setItemAsync('userToken', response.data.token);
    }
    return response.data;
  },

  async getProfile() {
    const response = await api.get<UserProfile>(ENDPOINTS.AUTH.PROFILE);
    return response.data;
  },

  // [NEW] Update Profile (supports images)
  async updateProfile(formData: FormData) {
    const response = await api.patch<UserProfile>(ENDPOINTS.AUTH.PROFILE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async logout() {
    await SecureStore.deleteItemAsync('userToken');
  },

  async getToken() {
    return await SecureStore.getItemAsync('userToken');
  }
};