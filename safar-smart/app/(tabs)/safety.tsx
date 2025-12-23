import React, { useState } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Alert,
  Vibration,
  ScrollView,
  Linking, // [NEW] Import Linking to open phone dialer
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";

import { ThemedText } from "../../components/themed-text";
import { ThemedView } from "../../components/themed-view";
import { Colors } from "../../constants/color";
import { useColorScheme } from "../../hooks/use-color-scheme";
import { safetyService } from "../../services/safety.service";

export default function SafetyScreen() {
  const [isSending, setIsSending] = useState(false);
  const colorScheme = useColorScheme() ?? "light";
  const themeColors = Colors[colorScheme];

  const handleSOSPress = async () => {
    Alert.alert(
      "CONFIRM SOS",
      "This will send your location to our servers and emergency contacts. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "SEND ALERT",
          style: "destructive",
          onPress: sendAlert,
        },
      ]
    );
  };

  const sendAlert = async () => {
    setIsSending(true);
    Vibration.vibrate([0, 500, 200, 500]);

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Allow location access to use SOS.");
        setIsSending(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});

      // Send data to YOUR backend API
      await safetyService.sendSOS({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      Alert.alert(
        "Alert Sent",
        "Help is on the way. Your location has been recorded."
      );
    } catch (error) {
      Alert.alert("Error", "Could not send alert. Check your internet.");
    } finally {
      setIsSending(false);
    }
  };

  // [NEW] Function to handle calls
  const handleCall = (number: string) => {
    // 'tel:' scheme opens the phone dialer
    const url = `tel:${number}`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (!supported) {
          Alert.alert("Error", "Phone calls not supported on this device");
        } else {
          return Linking.openURL(url);
        }
      })
      .catch((err) => console.error("An error occurred", err));
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Ionicons
            name="shield-checkmark"
            size={40}
            color={themeColors.text}
          />
          <ThemedText type="title" style={styles.title}>
            Safety Center
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Press and hold the button below in case of emergency.
          </ThemedText>
        </View>

        <View style={styles.centerContainer}>
          <TouchableOpacity
            style={[styles.sosButton, { backgroundColor: themeColors.danger }]}
            activeOpacity={0.7}
            onPress={handleSOSPress}
            onLongPress={handleSOSPress}
          >
            {isSending ? (
              <ActivityIndicator size="large" color="#fff" />
            ) : (
              <View style={styles.btnContent}>
                <ThemedText style={styles.sosText}>SOS</ThemedText>
                <Ionicons name="alert-circle" size={32} color="#fff" />
              </View>
            )}
          </TouchableOpacity>
          <ThemedText style={styles.locationText}>
            <Ionicons name="location" size={16} color={themeColors.tint} />{" "}
            Location Services Active
          </ThemedText>
        </View>

        <View style={styles.contactsList}>
          <ThemedText type="subtitle" style={{ marginBottom: 10 }}>
            Emergency Contacts
          </ThemedText>

          {/* We pass the handleCall function down or use it inline */}
          <ContactCard
            name="Police (Pakistan)"
            number="15"
            icon="call"
            color="#1976D2"
            themeColors={themeColors}
            onCall={() => handleCall("15")}
          />
          <ContactCard
            name="Ambulance"
            number="1122"
            icon="medkit"
            color={themeColors.success}
            themeColors={themeColors}
            onCall={() => handleCall("1122")}
          />
          <ContactCard
            name="Highway Police"
            number="130"
            icon="car"
            color="#F57C00"
            themeColors={themeColors}
            onCall={() => handleCall("130")}
          />
          <ContactCard
            name="Tourism Helpline"
            number="1422"
            icon="information-circle"
            color="#7B1FA2"
            themeColors={themeColors}
            onCall={() => handleCall("1422")}
          />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </ThemedView>
  );
}

// [UPDATED] Contact Card accepts onCall prop
const ContactCard = ({
  name,
  number,
  icon,
  color,
  themeColors,
  onCall,
}: any) => (
  <ThemedView type="card" style={styles.contactCard}>
    <View style={[styles.contactIcon, { backgroundColor: color }]}>
      <Ionicons name={icon} size={20} color="#fff" />
    </View>
    <View>
      <ThemedText type="defaultSemiBold">{name}</ThemedText>
      <ThemedText>{number}</ThemedText>
    </View>
    <TouchableOpacity style={styles.callButton} onPress={onCall}>
      <ThemedText style={{ color: themeColors.tint, fontWeight: "bold" }}>
        Call
      </ThemedText>
    </TouchableOpacity>
  </ThemedView>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20 },
  header: { alignItems: "center", marginTop: 20, marginBottom: 30 },
  title: { marginTop: 10 },
  subtitle: { textAlign: "center", color: "#888", marginTop: 5 },
  centerContainer: { alignItems: "center", marginBottom: 40 },
  sosButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: "center",
    alignItems: "center",
    elevation: 10,
    shadowColor: "#f00",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    borderWidth: 4,
    borderColor: "rgba(255,255,255,0.3)",
  },
  btnContent: { alignItems: "center" },
  sosText: { color: "#fff", fontSize: 48, fontWeight: "900" },
  locationText: { marginTop: 20, color: "#888" },
  contactsList: { flex: 1 },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  callButton: {
    marginLeft: "auto",
    padding: 8,
    paddingHorizontal: 15,
    backgroundColor: "rgba(100,100,100,0.1)",
    borderRadius: 8,
  },
});
