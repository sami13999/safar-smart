import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Keyboard,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, Region } from "react-native-maps";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { ThemedText } from "../../components/themed-text";
import { ThemedView } from "../../components/themed-view";
import { Colors } from "../../constants/color";
import { useColorScheme } from "../../hooks/use-color-scheme";

// Default Location (e.g., Peshawar/Islamabad)
const DEFAULT_REGION = {
  latitude: 33.6844,
  longitude: 73.0479,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

export default function ExploreScreen() {
  const mapRef = useRef<MapView>(null);
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const themeColors = Colors[colorScheme];

  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [region, setRegion] = useState<Region>(DEFAULT_REGION);

  // Dummy Listings (Replace this with API data later if needed)
  const [listings, setListings] = useState([
    { id: 1, title: "PC Hotel", lat: 33.6844, lng: 73.0479, price: "$120" },
    {
      id: 2,
      title: "Monal Restaurant",
      lat: 33.733,
      lng: 73.0645,
      price: "$40",
    },
  ]);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission to access location was denied");
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const userRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };

      setRegion(userRegion);
      mapRef.current?.animateToRegion(userRegion, 1000);
    })();
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    Keyboard.dismiss();

    try {
      // 1. Convert Text to Coordinates
      const geocodedLocation = await Location.geocodeAsync(searchQuery);

      if (geocodedLocation.length > 0) {
        const result = geocodedLocation[0];
        const newRegion = {
          latitude: result.latitude,
          longitude: result.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        };

        // 2. Move Map Camera
        setRegion(newRegion);
        mapRef.current?.animateToRegion(newRegion, 1000);
      } else {
        Alert.alert("Not Found", "Could not find that location.");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Something went wrong while searching.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      {/* Search Bar Overlay */}
      <View
        style={[
          styles.searchContainer,
          { backgroundColor: themeColors.background },
        ]}
      >
        <Ionicons
          name="search"
          size={20}
          color={themeColors.text}
          style={{ marginRight: 10 }}
        />
        <TextInput
          style={[styles.input, { color: themeColors.text }]}
          placeholder="Search city, place..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        {loading ? (
          <ActivityIndicator size="small" color={themeColors.tint} />
        ) : (
          <TouchableOpacity onPress={handleSearch}>
            <View style={[styles.goBtn, { backgroundColor: themeColors.tint }]}>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={DEFAULT_REGION}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {listings.map((item) => (
          <Marker
            key={item.id}
            coordinate={{ latitude: item.lat, longitude: item.lng }}
            title={item.title}
            description={item.price}
          >
            <View style={styles.markerBadge}>
              <ThemedText style={styles.markerText}>{item.price}</ThemedText>
            </View>
          </Marker>
        ))}
      </MapView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: "100%",
    height: "100%",
  },
  searchContainer: {
    position: "absolute",
    top: 50,
    left: 20,
    right: 20,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 25,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 5,
  },
  goBtn: {
    padding: 8,
    borderRadius: 20,
  },
  markerBadge: {
    backgroundColor: "#fff",
    padding: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    elevation: 2,
  },
  markerText: {
    fontWeight: "bold",
    fontSize: 12,
    color: "#000",
  },
});
