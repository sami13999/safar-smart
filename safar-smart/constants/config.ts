// constants/config.ts

// ✅ UPDATED: Matching your Wi-Fi IP from ipconfig
const IP_ADDRESS = '192.168.100.93'; 

// Define the base server URL explicitly
export const SERVER_URL = `http://${IP_ADDRESS}:8000`;

// Define the API base URL
const BASE_API_URL = `${SERVER_URL}/api`; 

// Export API_URL for api.ts service
export const API_URL = BASE_API_URL; 

export const ENDPOINTS = {
  AUTH: {
    LOGIN: `${BASE_API_URL}/auth/login/`,
    REGISTER: `${BASE_API_URL}/auth/register/`,
    PROFILE: `${BASE_API_URL}/auth/profile/`,
    FCM: `${BASE_API_URL}/auth/fcm/`,
  },
  TRIPS: {
    BASE: `${BASE_API_URL}/trips/`, 
  },
  LISTINGS: {
    BASE: `${BASE_API_URL}/listings/`,
    BOOK: `${BASE_API_URL}/bookings/create/`,
  }
};