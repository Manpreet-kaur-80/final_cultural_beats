
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "../../theme/color";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        {/* Header */}
        <Text style={styles.title}>Cultural Beats</Text>
        <Text style={styles.subtitle}>Choose what you want to do today:</Text>

        {/* 1) PROFILE – FIRST OPTION */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>👤 Profile</Text>
          <Text style={styles.cardDesc}>
            View and update your basic Cultural Beats profile.
          </Text>

          <TouchableOpacity
            style={styles.cardButton}
            onPress={() => router.push("/(tabs)/profile")}
          >
            <Text style={styles.cardButtonText}>Open Profile</Text>
          </TouchableOpacity>
        </View>

        {/* 2) Beats Library */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🎵 Beats Library</Text>
          <Text style={styles.cardDesc}>
            Browse cultural beats and find the sounds you like.
          </Text>

          <TouchableOpacity
            style={styles.cardButton}
            onPress={() => {
           router.push("/(tabs)/beats-library");
            }}
          >
            <Text style={styles.cardButtonText}>Open Beats List</Text>
          </TouchableOpacity>
        </View>

        {/* 3) Beat Mixer */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔊 Beat Mixer</Text>
          <Text style={styles.cardDesc}>
            Pick two beats and adjust volumes to create your own mix.
          </Text>

          <TouchableOpacity
            style={styles.cardButton}
            onPress={() => {
             router.push("/(tabs)/mixer-screen");
            }}
          >
            <Text style={styles.cardButtonText}>Go to Mixer</Text>
          </TouchableOpacity>
        </View>

        {/* 4) Saved Mixes */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💾 Saved Mixes</Text>
          <Text style={styles.cardDesc}>
            Your saved beat combinations.
          </Text>

          <TouchableOpacity
            style={styles.cardButton}
            onPress={() => {
              router.push("/(tabs)/saved-mixes");
            }}
          >
            <Text style={styles.cardButtonText}>View Saved Mixes</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 40,
  },
  container: {
    marginHorizontal: 20,
    padding: 20,
    backgroundColor: "#0D1117",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  title: {
    color: COLORS.textMain,
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    color: COLORS.textMuted,
    textAlign: "center",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#111827",
    borderRadius: 16,
    padding: 16,
    marginTop: 15,
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  cardTitle: {
    color: COLORS.textMain,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 6,
  },
  cardDesc: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginBottom: 14,
  },
  cardButton: {
    backgroundColor: "#ff7b29",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  cardButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});
