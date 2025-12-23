import React, { useState } from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { ThemedText } from "../../components/themed-text";
import { ThemedView } from "../../components/themed-view";
import { Colors } from "../../constants/color";

export default function RateAppScreen() {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");

  const submitReview = () => {
    if (rating === 0) {
      Alert.alert("Please select a rating");
      return;
    }
    // Simulate API call
    Alert.alert("Thank You!", "We appreciate your feedback.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.iconBox}>
          <Ionicons name="heart-circle" size={80} color={Colors.light.tint} />
        </View>

        <ThemedText type="title" style={{ textAlign: "center" }}>
          Rate Safar Smart
        </ThemedText>
        <ThemedText
          style={{ textAlign: "center", color: "#666", marginTop: 10 }}
        >
          Your opinion matters to us! How would you rate your experience?
        </ThemedText>

        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Ionicons
                name={star <= rating ? "star" : "star-outline"}
                size={40}
                color={star <= rating ? "#FFD700" : "#ccc"}
                style={{ marginHorizontal: 5 }}
              />
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Write a review (optional)..."
          multiline
          numberOfLines={4}
          value={review}
          onChangeText={setReview}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={submitReview}>
          <ThemedText
            style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}
          >
            Submit Review
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, alignItems: "center", paddingTop: 40 },
  iconBox: { marginBottom: 20 },
  starRow: { flexDirection: "row", marginVertical: 30 },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 15,
    height: 100,
    textAlignVertical: "top",
    backgroundColor: "#f9f9f9",
    fontSize: 16,
  },
  submitBtn: {
    width: "100%",
    backgroundColor: Colors.light.tint,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
});
