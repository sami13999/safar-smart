import React, { useState } from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { ThemedText } from "../../components/themed-text";
import { ThemedView } from "../../components/themed-view";
import { Colors } from "../../constants/color";

export default function SupportScreen() {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const faqs = [
    {
      id: 1,
      q: "How do I book a hotel?",
      a: "Go to the Explore tab, select a hotel, and click 'Book Now'. Your booking will appear in My Trips.",
    },
    {
      id: 2,
      q: "Can I cancel a trip?",
      a: "Yes, go to My Trips, select the trip settings, and choose 'Leave Trip' or delete it.",
    },
    {
      id: 3,
      q: "How does the SOS button work?",
      a: "Pressing SOS sends your live location to our server and alerts connected devices. Use only in emergencies.",
    },
    {
      id: 4,
      q: "Is the app free?",
      a: "Yes, Safar Smart is free to use for all travelers.",
    },
  ];

  const handleEmail = () => {
    Linking.openURL("mailto:support@safarsmart.com");
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={styles.header}>
          <Ionicons name="headset" size={60} color={Colors.light.tint} />
          <ThemedText type="title" style={{ marginTop: 10 }}>
            How can we help?
          </ThemedText>
        </View>

        <ThemedText type="subtitle" style={{ marginBottom: 15 }}>
          Frequently Asked Questions
        </ThemedText>

        {faqs.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.faqItem}
            onPress={() =>
              setExpandedId(expandedId === item.id ? null : item.id)
            }
          >
            <View style={styles.qRow}>
              <ThemedText style={styles.question}>{item.q}</ThemedText>
              <Ionicons
                name={expandedId === item.id ? "chevron-up" : "chevron-down"}
                size={20}
                color="#888"
              />
            </View>
            {expandedId === item.id && (
              <ThemedText style={styles.answer}>{item.a}</ThemedText>
            )}
          </TouchableOpacity>
        ))}

        <View style={styles.contactBox}>
          <ThemedText type="defaultSemiBold">Still need help?</ThemedText>
          <TouchableOpacity style={styles.emailBtn} onPress={handleEmail}>
            <Ionicons
              name="mail"
              size={20}
              color="#fff"
              style={{ marginRight: 10 }}
            />
            <ThemedText style={{ color: "#fff", fontWeight: "bold" }}>
              Contact Support
            </ThemedText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: "center", marginBottom: 30, marginTop: 10 },
  faqItem: {
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    backgroundColor: "rgba(150,150,150,0.1)",
    borderWidth: 1,
    borderColor: "rgba(150,150,150,0.2)",
  },
  qRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  question: { fontWeight: "600", flex: 1 },
  answer: { marginTop: 10, color: "#666", lineHeight: 20 },
  contactBox: {
    marginTop: 30,
    alignItems: "center",
    padding: 20,
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  emailBtn: {
    flexDirection: "row",
    backgroundColor: Colors.light.tint,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 15,
  },
});
