import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import api from "./api";
import { ENDPOINTS } from "../constants/config";

// Configure how notifications appear when app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Construct the FCM endpoint dynamically
// Ensure your backend URL is correct in constants/config.ts
const FCM_URL = ENDPOINTS.AUTH.PROFILE.replace("profile/", "fcm/");

export const notificationService = {
  async registerForPushNotificationsAsync() {
    let token;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("Failed to get push token for push notification!");
        return null;
      }

      // Get the token (Project ID is usually handled automatically by google-services.json)
      try {
        const tokenData = await Notifications.getExpoPushTokenAsync({
          // If you have a specific project ID from expo.dev, put it here:
          // projectId: 'your-project-id'
        });
        token = tokenData.data;
        console.log("Push Token Generated:", token);
      } catch (error) {
        console.log("Error fetching token:", error);
      }
    } else {
      console.log("Must use physical device for Push Notifications");
    }

    return token;
  },

  async sendTokenToBackend(token: string) {
    if (!token) return;
    try {
      await api.post(FCM_URL, { fcm_token: token });
      console.log("FCM Token synced with backend");
    } catch (e) {
      console.log("Failed to sync FCM token", e);
    }
  },
};
