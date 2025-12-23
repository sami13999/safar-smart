import React, { useState } from "react";
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  StatusBar,
  View,
  Image,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";

import { ThemedText } from "../components/themed-text";
import { ThemedView } from "../components/themed-view";
import { useColorScheme } from "../hooks/use-color-scheme";
import { Colors } from "../constants/color";
import { tripService } from "../services/trip.service";

export default function CreateTripScreen() {
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<"start" | "end">("start");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const colorScheme = useColorScheme() ?? "light";
  const themeColors = Colors[colorScheme];

  const formatDate = (date: Date | null) =>
    date ? date.toISOString().split("T")[0] : "";
  const displayDate = (date: Date | null) =>
    date ? date.toDateString() : "Select Date";

  const openDatePicker = (mode: "start" | "end") => {
    setPickerMode(mode);
    setShowPicker(true);
  };

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === "android") setShowPicker(false);
    if (event.type === "set" && selectedDate) {
      if (pickerMode === "start") {
        setStartDate(selectedDate);
        if (endDate && selectedDate > endDate) setEndDate(null);
      } else {
        if (startDate && selectedDate < startDate) {
          Alert.alert("Invalid Date", "End date cannot be before start date.");
          return;
        }
        setEndDate(selectedDate);
      }
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const onCreatePress = async () => {
    if (!title || !startDate || !endDate) {
      Alert.alert("Missing Info", "Please provide a Title and Dates.");
      return;
    }
    setIsSubmitting(true);
    try {
      await tripService.createTrip({
        title,
        start_date: formatDate(startDate),
        end_date: formatDate(endDate),
        image: imageUri || undefined,
      });
      router.dismiss();
      router.replace("/(tabs)/trips");
    } catch (error) {
      Alert.alert("Error", "Failed to create trip.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ThemedView type="card" style={styles.container}>
      <StatusBar barStyle={colorScheme === "dark" ? "light" : "dark"} />
      <View style={styles.header}>
        <ThemedText type="title">New Trip</ThemedText>
        <TouchableOpacity
          onPress={() => router.dismiss()}
          style={styles.closeButton}
        >
          <Ionicons name="close-circle" size={30} color={themeColors.icon} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView>
          <ThemedText type="subtitle" style={styles.subtitle}>
            Plan your next adventure
          </ThemedText>
          <TouchableOpacity
            onPress={pickImage}
            style={[styles.imagePicker, { borderColor: themeColors.border }]}
          >
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.previewImage} />
            ) : (
              <View style={styles.placeholder}>
                <Ionicons
                  name="image-outline"
                  size={40}
                  color={themeColors.icon}
                />
                <ThemedText style={{ color: themeColors.icon, marginTop: 5 }}>
                  Add Cover Photo
                </ThemedText>
              </View>
            )}
          </TouchableOpacity>

          <ThemedText style={styles.label}>Trip Title</ThemedText>
          <TextInput
            style={[
              styles.input,
              { borderColor: themeColors.border, color: themeColors.text },
            ]}
            placeholder="e.g., Lahore Food Tour"
            placeholderTextColor={themeColors.icon}
            value={title}
            onChangeText={setTitle}
          />

          <View style={styles.dateRow}>
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.label}>Start Date</ThemedText>
              <TouchableOpacity
                style={[
                  styles.input,
                  styles.dateInput,
                  { borderColor: themeColors.border },
                ]}
                onPress={() => openDatePicker("start")}
              >
                <ThemedText
                  style={{
                    color: startDate ? themeColors.text : themeColors.icon,
                  }}
                >
                  {displayDate(startDate)}
                </ThemedText>
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={themeColors.icon}
                />
              </TouchableOpacity>
            </View>
            <View style={{ width: 15 }} />
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.label}>End Date</ThemedText>
              <TouchableOpacity
                style={[
                  styles.input,
                  styles.dateInput,
                  { borderColor: themeColors.border },
                ]}
                onPress={() => openDatePicker("end")}
              >
                <ThemedText
                  style={{
                    color: endDate ? themeColors.text : themeColors.icon,
                  }}
                >
                  {displayDate(endDate)}
                </ThemedText>
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={themeColors.icon}
                />
              </TouchableOpacity>
            </View>
          </View>

          {showPicker && (
            <DateTimePicker
              testID="dateTimePicker"
              value={
                pickerMode === "start"
                  ? startDate || new Date()
                  : endDate || startDate || new Date()
              }
              mode="date"
              display="default"
              onChange={onDateChange}
              // FIX: This disables past dates!
              minimumDate={new Date()}
            />
          )}

          <TouchableOpacity
            style={[styles.button, { backgroundColor: themeColors.tint }]}
            onPress={onCreatePress}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={themeColors.background} />
            ) : (
              <ThemedText style={styles.buttonText}>
                <Ionicons
                  name="map-outline"
                  size={18}
                  color={themeColors.background}
                />{" "}
                Create Trip
              </ThemedText>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: (StatusBar.currentHeight || 20) + 10,
  },
  closeButton: { padding: 5 },
  keyboardView: { flex: 1, padding: 25, paddingTop: 0 },
  subtitle: { fontSize: 18, color: "#888", marginBottom: 20 },
  label: { marginBottom: 8, fontWeight: "600", fontSize: 16 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    fontSize: 16,
  },
  dateInput: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateRow: { flexDirection: "row", justifyContent: "space-between" },
  button: {
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "bold",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  imagePicker: {
    height: 150,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
    borderStyle: "dashed",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  previewImage: { width: "100%", height: "100%" },
  placeholder: { alignItems: "center" },
});
