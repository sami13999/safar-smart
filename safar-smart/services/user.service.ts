import api from "./api";
import { ENDPOINTS } from "../constants/config";
import { UserProfile } from "../types";

export const userService = {
  // Get latest profile data
  async getProfile() {
    const response = await api.get<UserProfile>(ENDPOINTS.AUTH.PROFILE);
    return response.data;
  },

  // Update text details (username, travel style, password)
  async updateProfile(data: Partial<UserProfile> & { password?: string }) {
    // We use PATCH to update only changed fields
    const response = await api.patch(ENDPOINTS.AUTH.PROFILE, data);
    return response.data;
  },

  // Update Avatar (Requires special Multipart Form Data)
  async uploadAvatar(uri: string) {
    const formData = new FormData();

    // @ts-ignore: React Native FormData expects 'uri', 'name', 'type'
    formData.append("avatar", {
      uri: uri,
      name: "profile.jpg",
      type: "image/jpeg",
    });

    const response = await api.patch(ENDPOINTS.AUTH.PROFILE, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },
};
