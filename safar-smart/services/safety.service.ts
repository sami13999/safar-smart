import api from './api';
import { ENDPOINTS } from '../constants/config';

// Add SAFETY endpoint to config below first, or define it here
const SAFETY_URL = ENDPOINTS.AUTH.LOGIN.replace('auth/login/', 'safety/alert/');

export const safetyService = {
  async sendSOS(location: { latitude: number; longitude: number }) {
    try {
        const response = await api.post(SAFETY_URL, location);
        return response.data;
    } catch (error) {
        throw error;
    }
  }
};