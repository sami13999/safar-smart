import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  View,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { ThemedText } from "../../../components/themed-text";
import { ThemedView } from "../../../components/themed-view";
import { Colors } from "../../../constants/color";
import { useColorScheme } from "../../../hooks/use-color-scheme";
import { tripService } from "../../../services/trip.service";

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: string;
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I am Safar Smart AI. Ask me anything about your trip!",
      sender: "bot",
      timestamp: "Now",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const colorScheme = useColorScheme() ?? "light";
  const themeColors = Colors[colorScheme];

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      // Connect to Real Backend
      const data = await tripService.sendChatMessage(Number(id), userMsg.text);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response,
        sender: "bot",
        timestamp: data.timestamp,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, I can't reach the server right now.",
        sender: "bot",
        timestamp: "Error",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages, loading]);

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === "user";
    return (
      <View
        style={[
          styles.messageBubble,
          isUser
            ? { alignSelf: "flex-end", backgroundColor: themeColors.tint }
            : { alignSelf: "flex-start", backgroundColor: themeColors.card },
        ]}
      >
        <ThemedText
          style={isUser ? { color: "#fff" } : { color: themeColors.text }}
        >
          {item.text}
        </ThemedText>
        <ThemedText
          style={[
            styles.timestamp,
            isUser ? { color: "rgba(255,255,255,0.7)" } : { color: "#888" },
          ]}
        >
          {item.timestamp}
        </ThemedText>
      </View>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.list}
          keyboardDismissMode="on-drag"
        />
        {loading && (
          <View style={{ padding: 10, marginLeft: 20 }}>
            <ThemedText style={{ fontSize: 12, color: "#888" }}>
              Safar AI is thinking...
            </ThemedText>
          </View>
        )}
        <View
          style={[
            styles.inputContainer,
            {
              borderTopColor: themeColors.border,
              backgroundColor: themeColors.background,
            },
          ]}
        >
          <TextInput
            style={[
              styles.input,
              { backgroundColor: themeColors.card, color: themeColors.text },
            ]}
            placeholder="Ask about hotels, weather..."
            placeholderTextColor="#888"
            value={inputText}
            onChangeText={setInputText}
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: themeColors.tint }]}
            onPress={sendMessage}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 20, paddingBottom: 20 },
  messageBubble: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  timestamp: { fontSize: 10, marginTop: 4, textAlign: "right" },
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    paddingHorizontal: 15,
    alignItems: "center",
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    padding: 12,
    borderRadius: 25,
    marginRight: 10,
    fontSize: 16,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
});
