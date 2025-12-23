import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  Image,
  View,
  ScrollView,
  Alert,
  RefreshControl,
  Modal,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { ThemedText } from "../../components/themed-text";
import { ThemedView } from "../../components/themed-view";
import { Colors } from "../../constants/color";
import { useAuth } from "../../context/AuthContext";
import { userService } from "../../services/user.service";
import { tripService } from "../../services/trip.service";
import { SERVER_URL } from "../../constants/config";
import { UserProfile } from "../../types";
import ImageModal from "../profile/image-modal"; // We will create this next

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tripCount, setTripCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [isImageModalVisible, setImageModalVisible] = useState(false);

  const themeColors = Colors.light;

  const loadData = async () => {
    try {
      // Parallel fetch for speed
      const [userData, trips] = await Promise.all([
        userService.getProfile(),
        tripService.getMyTrips(),
      ]);
      setProfile(userData);
      setTripCount(trips.length);
    } catch (e) {
      console.log("Error loading profile", e);
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure?", [
      { text: "Cancel" },
      { text: "Log Out", style: "destructive", onPress: signOut },
    ]);
  };

  const getAvatarUrl = (path?: string) => {
    if (!path) return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    if (path.startsWith("http")) return path;
    return `${SERVER_URL}${path}`;
  };

  const getLevel = (count: number) => {
    if (count > 10) return { title: "Expert Voyager", color: "#FFD700" };
    if (count > 5) return { title: "Seasoned Traveler", color: "#C0C0C0" };
    return { title: "Novice Explorer", color: "#CD7F32" };
  };

  const level = getLevel(tripCount);
  const avatarUrl = getAvatarUrl(profile?.avatar);

  return (
    <ThemedView style={styles.container}>
      {/* Full Screen Image Modal */}
      <ImageModal
        visible={isImageModalVisible}
        imageUri={avatarUrl}
        onClose={() => setImageModalVisible(false)}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 50 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
          />
        }
      >
        <View style={styles.header}>
          {/* Avatar with Tap to View */}
          <TouchableOpacity onPress={() => setImageModalVisible(true)}>
            <View
              style={[styles.avatarContainer, { borderColor: level.color }]}
            >
              <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            </View>
          </TouchableOpacity>

          <ThemedText type="title" style={{ marginTop: 10 }}>
            {profile?.username || "Traveler"}
          </ThemedText>
          <ThemedText style={{ color: "#888" }}>{profile?.email}</ThemedText>

          <View
            style={[styles.levelBadge, { backgroundColor: level.color + "20" }]}
          >
            <Ionicons
              name="medal"
              size={16}
              color={level.color}
              style={{ marginRight: 5 }}
            />
            <ThemedText style={{ color: level.color, fontWeight: "bold" }}>
              {level.title}
            </ThemedText>
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatBox label="Trips" value={tripCount.toString()} />
          <StatBox label="Style" value={profile?.travel_style || "-"} />
          <StatBox
            label="Language"
            value={profile?.preferred_language?.toUpperCase() || "EN"}
          />
        </View>

        <View style={styles.menu}>
          <MenuItem
            icon="settings-outline"
            label="Account Settings"
            onPress={() => router.push("/profile/edit")}
          />
          <MenuItem
            icon="notifications-outline"
            label="Notifications"
            onPress={() => router.push("/profile/notifications")}
          />
          <MenuItem
            icon="star-outline"
            label="Rate App"
            onPress={() => router.push("/profile/rate")}
          />
          <MenuItem
            icon="help-circle-outline"
            label="Help & Support"
            onPress={() => router.push("/profile/support")}
          />
          <MenuItem
            icon="log-out-outline"
            label="Log Out"
            color="red"
            onPress={handleLogout}
          />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const StatBox = ({ label, value }: any) => (
  <View style={styles.statBox}>
    <ThemedText type="defaultSemiBold" style={{ fontSize: 18 }}>
      {value}
    </ThemedText>
    <ThemedText
      style={{ fontSize: 12, color: "#888", textTransform: "capitalize" }}
    >
      {label}
    </ThemedText>
  </View>
);

const MenuItem = ({ icon, label, onPress, color }: any) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={styles.menuIconBox}>
      <Ionicons name={icon as any} size={22} color={color || "#555"} />
    </View>
    <ThemedText style={[styles.menuText, color && { color }]}>
      {label}
    </ThemedText>
    <Ionicons name="chevron-forward" size={18} color="#ccc" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: "center", paddingTop: 60, paddingBottom: 20 },
  avatarContainer: { borderWidth: 3, borderRadius: 60, padding: 3 },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#eee",
  },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  statBox: { alignItems: "center" },
  menu: { padding: 20 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  menuIconBox: { width: 40, alignItems: "center" },
  menuText: { flex: 1, fontSize: 16 },
});
