import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  ScrollView,
  View,
  TouchableOpacity,
  ImageBackground,
  Image,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { ThemedText } from "../../components/themed-text";
import { ThemedView } from "../../components/themed-view";
import { useAuth } from "../../context/AuthContext";
import { Colors } from "../../constants/color";
import { useColorScheme } from "../../hooks/use-color-scheme";
import { tripService } from "../../services/trip.service";
import { API_URL } from "../../constants/config";

export default function HomeScreen() {
  const { user } = useAuth();
  const colorScheme = useColorScheme() ?? "light";
  const themeColors = Colors[colorScheme];

  const [tripCount, setTripCount] = useState(0);
  const [nextTrip, setNextTrip] = useState<any>(null);

  const getAvatarSource = () => {
    if (!user?.avatar) return null;
    if (user.avatar.startsWith("http")) {
      return { uri: user.avatar };
    }
    const baseUrl = API_URL.replace("/api", "");
    return { uri: `${baseUrl}${user.avatar}` };
  };

  useFocusEffect(
    useCallback(() => {
      const loadDashboardData = async () => {
        try {
          const trips = await tripService.getMyTrips();
          setTripCount(trips.length);

          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const activeTrips = trips.filter(
            (t) => new Date(t.end_date) >= today
          );
          const sortedTrips = activeTrips.sort(
            (a, b) =>
              new Date(a.start_date).getTime() -
              new Date(b.start_date).getTime()
          );

          if (sortedTrips.length > 0) {
            const upcoming = sortedTrips[0];
            const start = new Date(upcoming.start_date);
            const diffTime = start.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            let tripImage =
              "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1000";
            if (upcoming.image) {
              if (upcoming.image.startsWith("http")) {
                tripImage = upcoming.image;
              } else {
                const baseUrl = API_URL.replace("/api", "");
                tripImage = `${baseUrl}${upcoming.image}`;
              }
            }

            setNextTrip({
              id: upcoming.id,
              title: upcoming.title,
              daysLeft: diffDays > 0 ? diffDays : 0,
              image: tripImage,
            });
          } else {
            setNextTrip(null);
          }
        } catch (e) {
          console.log("Dashboard load error", e);
        }
      };
      loadDashboardData();
    }, [])
  );

  const QuickAction = ({ icon, label, route, color }: any) => (
    <TouchableOpacity
      style={[styles.actionItem, { backgroundColor: themeColors.card }]}
      onPress={() => router.push(route)}
    >
      <View style={[styles.actionIcon, { backgroundColor: color + "20" }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <ThemedText style={styles.actionLabel}>{label}</ThemedText>
    </TouchableOpacity>
  );

  const avatarSource = getAvatarSource();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: themeColors.background }]}
    >
      <View style={styles.header}>
        <View>
          <ThemedText style={styles.greeting}>As-salamu alaykum,</ThemedText>
          <ThemedText type="title">{user?.username || "Traveler"}</ThemedText>
        </View>
        <TouchableOpacity onPress={() => router.push("/(tabs)/profile")}>
          {/* [UPDATED] Larger Header Avatar */}
          <View
            style={[
              styles.avatar,
              { backgroundColor: themeColors.tint, overflow: "hidden" },
            ]}
          >
            {avatarSource ? (
              <Image
                source={avatarSource}
                style={{ width: "100%", height: "100%" }}
              />
            ) : (
              <ThemedText style={styles.avatarText}>
                {user?.username?.charAt(0).toUpperCase() || "U"}
              </ThemedText>
            )}
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Up Next
        </ThemedText>
        {nextTrip ? (
          <TouchableOpacity onPress={() => router.push(`/trip/${nextTrip.id}`)}>
            <ImageBackground
              source={{ uri: nextTrip.image }}
              style={styles.heroCard}
              imageStyle={{ borderRadius: 16 }}
            >
              <View style={styles.heroOverlay}>
                <View style={styles.badge}>
                  <Ionicons name="time" size={14} color="#fff" />
                  <ThemedText style={styles.badgeText}>
                    {nextTrip.daysLeft === 0
                      ? "Ongoing"
                      : `In ${nextTrip.daysLeft} Days`}
                  </ThemedText>
                </View>
                <ThemedText style={styles.heroTitle}>
                  {nextTrip.title}
                </ThemedText>
                <ThemedText style={styles.heroSubtitle}>
                  Tap to view itinerary
                </ThemedText>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        ) : (
          <ThemedView
            type="card"
            style={{ padding: 20, alignItems: "center", borderRadius: 16 }}
          >
            <ThemedText style={{ color: "#888" }}>
              No upcoming trips.
            </ThemedText>
            <TouchableOpacity onPress={() => router.push("/modal")}>
              <ThemedText
                style={{
                  color: themeColors.tint,
                  fontWeight: "bold",
                  marginTop: 10,
                }}
              >
                Plan one now!
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>
        )}
      </View>

      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Quick Actions
        </ThemedText>
        <View style={styles.actionsGrid}>
          <QuickAction
            icon="add-circle"
            label="New Trip"
            route="/modal"
            color={themeColors.tint}
          />
          {nextTrip ? (
            <>
              <QuickAction
                icon="wallet"
                label="Expenses"
                route={`/trip/${nextTrip.id}/expenses`}
                color={themeColors.success}
              />
              <QuickAction
                icon="chatbubbles"
                label="AI Chat"
                route={`/trip/${nextTrip.id}/chat`}
                color="#7E57C2"
              />
            </>
          ) : (
            <QuickAction
              icon="map"
              label="All Trips"
              route="/(tabs)/trips"
              color={themeColors.icon}
            />
          )}
          <QuickAction
            icon="shield-checkmark"
            label="SOS"
            route="/(tabs)/safety"
            color={themeColors.danger}
          />
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Your Journey
        </ThemedText>
        <ThemedView type="card" style={styles.statsRow}>
          <View style={styles.statItem}>
            <ThemedText type="title" style={{ color: themeColors.tint }}>
              {tripCount}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Trips</ThemedText>
          </View>
          <View
            style={[
              styles.verticalLine,
              { backgroundColor: themeColors.border },
            ]}
          />
          <View style={styles.statItem}>
            <ThemedText type="title" style={{ color: themeColors.warning }}>
              {user?.achievements?.countries_visited || 0}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Countries</ThemedText>
          </View>
          <View
            style={[
              styles.verticalLine,
              { backgroundColor: themeColors.border },
            ]}
          />
          <View style={styles.statItem}>
            <ThemedText type="title" style={{ color: themeColors.success }}>
              {user?.achievements?.kilometers_traveled || 0}
            </ThemedText>
            <ThemedText style={styles.statLabel}>km Travelled</ThemedText>
          </View>
        </ThemedView>
      </View>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 20,
  },
  greeting: { fontSize: 16, color: "#888", marginBottom: 4 },

  // Increased size from 50 to 60 for better visibility in header
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: "#fff", fontSize: 24, fontWeight: "bold" },

  section: { paddingHorizontal: 20, marginBottom: 25 },
  sectionTitle: { marginBottom: 15 },
  heroCard: { height: 180, width: "100%", justifyContent: "flex-end" },
  heroOverlay: {
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 15,
    borderRadius: 16,
    height: "100%",
    justifyContent: "flex-end",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  badgeText: { color: "#fff", fontSize: 12, marginLeft: 4, fontWeight: "600" },
  heroTitle: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  heroSubtitle: { color: "#ddd", fontSize: 14, marginTop: 4 },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  actionItem: {
    width: "48%",
    padding: 15,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 0,
  },
  actionIcon: { padding: 8, borderRadius: 8, marginRight: 10 },
  actionLabel: { fontWeight: "600" },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 20,
    borderRadius: 16,
  },
  statItem: { alignItems: "center" },
  statLabel: { color: "#888", fontSize: 12, marginTop: 4 },
  verticalLine: { width: 1, height: "100%" },
});
