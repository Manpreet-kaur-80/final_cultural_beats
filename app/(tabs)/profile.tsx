import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "@/theme/color";
import { auth, db } from "../../data/firebaseConfig";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

export default function ProfileScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [favoriteBeat, setFavoriteBeat] = useState("");
  const [mode, setMode] = useState("Listening");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // 🔹 Load profile when screen opens
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const user = auth.currentUser;
        console.log("Profile — currentUser:", user?.uid);

        if (!user) {
          setIsLoading(false);
          Alert.alert(
            "Not signed in",
            "Please sign in again to view your profile."
          );
          return;
        }

        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          const data = snap.data() as any;
          console.log("Profile data loaded:", data);

          setFullName(data.fullName || "");
          setEmail(data.email || user.email || "");
          setFavoriteBeat(data.favoriteBeat || "");
          setMode(data.mode || "Listening");
        } else {
          // no doc yet → at least show their auth email
          setEmail(user.email || "");
        }
      } catch (err) {
        console.log("Error loading profile:", err);
        Alert.alert("Error", "Could not load your profile.");
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  // 🔹 Save profile to Firestore
  const handleSave = async () => {
    console.log("Save Profile tapped");
    const user = auth.currentUser;

    if (!user) {
      Alert.alert(
        "Not signed in",
        "Please sign in again before saving your profile."
      );
      return;
    }

    if (!fullName || !email) {
      Alert.alert("Missing info", "Full Name and Email are required.");
      return;
    }

    try {
      setIsSaving(true);
      console.log("Saving profile for:", user.uid);

      const ref = doc(db, "users", user.uid);
      await setDoc(
        ref,
        {
          fullName,
          email,
          favoriteBeat,
          mode,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      console.log("Profile saved successfully");
      Alert.alert("Profile Saved", "Your Cultural Beats profile has been saved.");
    } catch (err) {
      console.log("Error saving profile:", err);
      Alert.alert(
        "Error",
        "Could not save your profile. Please check your connection and rules."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // 🔹 Small loading state while fetching Firestore
  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#050816",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: COLORS.textMain }}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>
          View and update your basic Cultural Beats profile.
        </Text>

        <View style={styles.card}>
          {/* Avatar circle */}
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {fullName ? fullName.trim()[0].toUpperCase() : "MK"}
            </Text>
          </View>

          {/* Fields */}
          <View style={styles.fields}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Your name"
              placeholderTextColor={COLORS.textMuted}
              value={fullName}
              onChangeText={setFullName}
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>Favorite Beat / Culture</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Punjabi Dhol, Bhangra"
              placeholderTextColor={COLORS.textMuted}
              value={favoriteBeat}
              onChangeText={setFavoriteBeat}
            />

            <Text style={styles.label}>Preferred Mode</Text>
            <TextInput
              style={styles.input}
              placeholder="Listening / Mixing / Both"
              placeholderTextColor={COLORS.textMuted}
              value={mode}
              onChangeText={setMode}
            />

            {/* Save button */}
            <TouchableOpacity
              style={styles.button}
              onPress={handleSave}
              disabled={isSaving}
            >
              <Text style={styles.buttonText}>
                {isSaving ? "Saving..." : "Save Profile"}
              </Text>
            </TouchableOpacity>

            {/* Back button */}
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={() => router.back()}
            >
              <Text style={styles.secondaryButtonText}>⬅ Back Home</Text>
            </TouchableOpacity>
          </View>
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
  },
  title: {
    color: COLORS.textMain,
    fontSize: 26,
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
    padding: 20,
    borderWidth: 1,
    borderColor: "#1F2937",
    alignItems: "center",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#1F2937",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: {
    color: COLORS.textMain,
    fontSize: 24,
    fontWeight: "700",
  },
  fields: {
    alignSelf: "stretch",
  },
  label: {
    color: COLORS.textMain,
    fontSize: 14,
    marginBottom: 4,
    marginTop: 10,
  },
  input: {
    backgroundColor: "#0D1117",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.textMain,
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  button: {
    backgroundColor: "#ff7b29",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 18,
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#ff7b29",
  },
  secondaryButtonText: {
    color: "#ff7b29",
    fontSize: 15,
    fontWeight: "600",
  },
});
