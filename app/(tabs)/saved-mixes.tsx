// app/(tabs)/saved-mixes.tsx

import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { Audio, AVPlaybackSource } from "expo-av";

import beatsData from "@/data/beats.json";
import { LOCAL_AUDIO_MAP } from "@/data/localAudioMap";
import {
  useSavedMixes,
  SavedMix,
} from "../../components/SavedMixesContext";

type Beat = {
  id: string;
  title: string;
  culture: string;
  tags?: string[];
  audioKey: string;
};


const beats = beatsData as Beat[];

// Helper: find beat by ID
const getBeatById = (id: string | null | undefined): Beat | null => {
  if (!id) return null;
  return beats.find((b) => b.id === id) ?? null;
};

export default function SavedMixesScreen() {
  const router = useRouter();
  const { savedMixes, deleteMix } = useSavedMixes();

  const [soundA, setSoundA] = useState<Audio.Sound | null>(null);
  const [soundB, setSoundB] = useState<Audio.Sound | null>(null);
  const [currentMixId, setCurrentMixId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAndUnload();
    };
  }, []);

  const stopAndUnload = async () => {
    try {
      if (soundA) {
        await soundA.stopAsync();
        await soundA.unloadAsync();
      }
      if (soundB) {
        await soundB.stopAsync();
        await soundB.unloadAsync();
      }
    } catch (e) {
      console.warn("Error stopping sounds:", e);
    } finally {
      setSoundA(null);
      setSoundB(null);
      setIsPlaying(false);
      setCurrentMixId(null);
    }
  };

  const handlePlaySavedMix = async (mix: SavedMix) => {
    const beatA = getBeatById(mix.beatAId);
    const beatB = getBeatById(mix.beatBId);

    if (!beatA && !beatB) {
      console.warn("No beats found for this mix.");
      return;
    }

    await stopAndUnload();

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
      });

      const volumeA = 0.85;
      const volumeB = 0.75;

      // Channel A
      if (beatA) {
        const sourceA: AVPlaybackSource | undefined =
          LOCAL_AUDIO_MAP[beatA.audioKey];
        if (sourceA) {
          const { sound } = await Audio.Sound.createAsync(sourceA);
          await sound.setVolumeAsync(volumeA);
          setSoundA(sound);
          await sound.playAsync();
        }
      }

      // Channel B
      if (beatB) {
        const sourceB: AVPlaybackSource | undefined =
          LOCAL_AUDIO_MAP[beatB.audioKey];
        if (sourceB) {
          const { sound } = await Audio.Sound.createAsync(sourceB);
          await sound.setVolumeAsync(volumeB);
          setSoundB(sound);
          await sound.playAsync();
        }
      }

      setCurrentMixId(mix.id);
      setIsPlaying(true);
    } catch (error) {
      console.error("Error playing saved mix:", error);
      setIsPlaying(false);
      setCurrentMixId(null);
    }
  };

  const handleOpenInMixer = (mix: SavedMix) => {
    // Open mixer with beatA pre-selected
    router.push({
      pathname: "/mixer-screen",
      params: {
        beatId: mix.beatAId,
      },
    } as any);
  };

  const handleDeleteMix = async (mixId: string) => {
    deleteMix(mixId);

    if (mixId === currentMixId) {
      await stopAndUnload();
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.container}>
        <Text style={styles.title}>Saved Mixes</Text>
        <Text style={styles.subtitle}>
          Your saved and favourite beat combinations.
        </Text>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {savedMixes.map((mix) => (
            <View key={mix.id} style={styles.card}>
              <Text style={styles.mixTitle}>{mix.title}</Text>
              <Text style={styles.mixDescription}>
                {mix.description}
              </Text>

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.smallButton}
                  onPress={() => handlePlaySavedMix(mix)}
                >
                  <Text style={styles.smallButtonText}>
                    {isPlaying && currentMixId === mix.id
                      ? "Replay"
                      : "Play"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.smallButton}
                  onPress={() => handleOpenInMixer(mix)}
                >
                  <Text style={styles.smallButtonText}>
                    Open in Mixer
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.smallButton}
                  onPress={() => handleDeleteMix(mix.id)}
                >
                  <Text style={styles.smallButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {savedMixes.length === 0 && (
            <Text style={styles.emptyText}>
              You don&apos;t have any saved mixes yet.
            </Text>
          )}

          <TouchableOpacity
            style={[styles.mainButton, styles.secondaryButton]}
            onPress={() => router.push("/")}
          >
            <Text style={styles.mainButtonText}>
              ⬅ Back to Home
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Outer background
  root: {
    flex: 1,
    backgroundColor: "#050816",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  // Inner "phone" container
  container: {
    width: "100%",
    maxWidth: 430,
    minHeight: "90%",
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderRadius: 28,
    backgroundColor: "#0c0f1c",
    shadowColor: "#000",
    shadowOpacity: 0.9,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 20 },
    elevation: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: "#a5a5a5",
    textAlign: "center",
    marginBottom: 18,
  },
  card: {
    backgroundColor: "rgba(15,23,42,0.95)",
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.35)",
    shadowColor: "#000",
    shadowOpacity: 0.7,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  mixTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 4,
  },
  mixDescription: {
    fontSize: 13,
    color: "#a5a5a5",
    marginBottom: 10,
  },
  actionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  smallButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#00d8cc",
    justifyContent: "center",
    alignItems: "center",
  },
  smallButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#020617",
  },
  mainButton: {
    marginTop: 8,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    borderWidth: 1,
    borderColor: "#4b5563",
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#ff7b29",
  },
  mainButtonText:  {
    color: "#ff7b29",
    fontSize: 15,
    fontWeight: "600",
  },
  emptyText: {
    marginTop: 12,
    marginBottom: 8,
    textAlign: "center",
    fontSize: 13,
    color: "#a5a5a5",
  },
});
