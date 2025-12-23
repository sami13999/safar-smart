import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  FlatList,
  View,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { ThemedText } from "../../../components/themed-text";
import { ThemedView } from "../../../components/themed-view";
import { Colors } from "../../../constants/color";
import { useColorScheme } from "../../../hooks/use-color-scheme";
import { tripService, Settlement } from "../../../services/trip.service";

export default function ExpensesScreen() {
  const { id } = useLocalSearchParams();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [activeTab, setActiveTab] = useState<"list" | "settlement">("list");

  const colorScheme = useColorScheme() ?? "light";
  const themeColors = Colors[colorScheme];

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const trip = await tripService.getTripDetails(Number(id));
      setExpenses(trip.expenses || []);

      const settleData = await tripService.getSettlement(Number(id));
      setSettlements(settleData);
    } catch (e) {
      console.log(e);
    }
  };

  const renderExpense = ({ item }: { item: any }) => (
    <ThemedView type="card" style={styles.card}>
      <View style={styles.row}>
        <View
          style={[styles.iconBox, { backgroundColor: themeColors.tint + "20" }]}
        >
          <Ionicons name="receipt" size={20} color={themeColors.tint} />
        </View>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <ThemedText type="defaultSemiBold">{item.description}</ThemedText>
          <ThemedText style={{ fontSize: 12, color: "#888" }}>
            Paid by {item.paid_by?.username}
          </ThemedText>
        </View>
        <ThemedText
          type="defaultSemiBold"
          style={{ color: themeColors.danger }}
        >
          {item.currency} {item.amount}
        </ThemedText>
      </View>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "list" && {
              borderBottomColor: themeColors.tint,
              borderBottomWidth: 2,
            },
          ]}
          onPress={() => setActiveTab("list")}
        >
          <ThemedText
            style={
              activeTab === "list"
                ? { color: themeColors.tint, fontWeight: "bold" }
                : { color: "#888" }
            }
          >
            Expenses
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "settlement" && {
              borderBottomColor: themeColors.tint,
              borderBottomWidth: 2,
            },
          ]}
          onPress={() => setActiveTab("settlement")}
        >
          <ThemedText
            style={
              activeTab === "settlement"
                ? { color: themeColors.tint, fontWeight: "bold" }
                : { color: "#888" }
            }
          >
            Settlement
          </ThemedText>
        </TouchableOpacity>
      </View>

      {activeTab === "list" ? (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderExpense}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <ThemedText
              style={{ textAlign: "center", marginTop: 50, color: "#888" }}
            >
              No expenses recorded.
            </ThemedText>
          }
        />
      ) : (
        <ScrollView style={styles.list}>
          {settlements.length === 0 ? (
            <ThemedText
              style={{ textAlign: "center", marginTop: 50, color: "#888" }}
            >
              Everyone is settled up!
            </ThemedText>
          ) : (
            settlements.map((item, index) => (
              <ThemedView key={index} type="card" style={styles.card}>
                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <ThemedText>
                      <ThemedText style={{ fontWeight: "bold" }}>
                        {item.payer.username}
                      </ThemedText>{" "}
                      owes{" "}
                      <ThemedText style={{ fontWeight: "bold" }}>
                        {item.payee.username}
                      </ThemedText>
                    </ThemedText>
                  </View>
                  <ThemedText
                    type="defaultSemiBold"
                    style={{ color: themeColors.success }}
                  >
                    {item.currency} {item.amount}
                  </ThemedText>
                </View>
              </ThemedView>
            ))
          )}
        </ScrollView>
      )}

      {/* Add Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: themeColors.tint }]}
        onPress={() => router.push(`/trip/${id}/add-expense`)}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tab: { flex: 1, padding: 15, alignItems: "center" },
  list: { padding: 20 },
  card: { padding: 15, borderRadius: 12, marginBottom: 10 },
  row: { flexDirection: "row", alignItems: "center" },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },
});
