import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Audio, AVPlaybackSource } from "expo-av";
import beatsData from "@/data/beats.json";
import { LOCAL_AUDIO_MAP } from "@/data/localAudioMap";
import { useSavedMixes } from "@/components/SavedMixesContext";

type Beat = {
  id: string;
  title: string;
  culture: string;
  tags?: string[];
  audioKey: string;
};

const beats = beatsData as Beat[];

// Helper: get beat by id //
const getBeatById = (id: string | null | undefined): Beat | null => {
  if (!id) return null;
  return beats.find((b) => b.id === id) ?? null;
};

export default function MixerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    beatId?: string;
    title?: string;
    audioKey?: string;
  }>();

  const { addMix } = useSavedMixes();

  // Sounds
  const [soundA, setSoundA] = useState<Audio.Sound | null>(null);
  const [soundB, setSoundB] = useState<Audio.Sound | null>(null);

  // Selected beats (two beats) //
  const [selectedBeatAId, setSelectedBeatAId] = useState<string | null>(
    params.beatId ?? (beats[0]?.id ?? null)
  );
  const [selectedBeatBId, setSelectedBeatBId] = useState<string | null>(
    beats[1]?.id ?? null
  );

  // Volumes between 0 and 1 //
  const [volumeA, setVolumeA] = useState(0.8);
  const [volumeB, setVolumeB] = useState(0.8);

  const [isPlaying, setIsPlaying] = useState(false);

  //  Only unload sounds when they change / screen //
  useEffect(() => {
    return () => {
      if (soundA) {
        soundA.unloadAsync();
      }
      if (soundB) {
        soundB.unloadAsync();
      }
    };
  }, [soundA, soundB]);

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
    }
  };

  const handlePlayMix = async () => {
    const beatA = getBeatById(selectedBeatAId);
    const beatB = getBeatById(selectedBeatBId);

    if (!beatA && !beatB) {
      console.warn("No beat is selected to play.");
      return;
    }

    // stop any current mix first //
    await stopAndUnload();

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
      });

      // Beat A //
      if (beatA) {
        const sourceA: AVPlaybackSource | undefined =
          LOCAL_AUDIO_MAP[beatA.audioKey];
        if (sourceA) {
          const { sound } = await Audio.Sound.createAsync(sourceA);
          await sound.setVolumeAsync(volumeA);
          setSoundA(sound);
          await sound.playAsync();
        } else {
          console.warn("No audio source for beat A:", beatA.audioKey);
        }
      }

      // Beat B //
      if (beatB) {
        const sourceB: AVPlaybackSource | undefined =
          LOCAL_AUDIO_MAP[beatB.audioKey];
        if (sourceB) {
          const { sound } = await Audio.Sound.createAsync(sourceB);
          await sound.setVolumeAsync(volumeB);
          setSoundB(sound);
          await sound.playAsync();
        } else {
          console.warn("No audio source for beat B:", beatB.audioKey);
        }
      }

      setIsPlaying(true);
    } catch (error) {
      console.error("Error playing mix:", error);
      setIsPlaying(false);
    }
  };

  const handleStopMix = async () => {
    await stopAndUnload();
  };

  const changeVolumeA = async (delta: number) => {
    const newVol = Math.max(0, Math.min(1, volumeA + delta));
    setVolumeA(newVol);
    if (soundA) {
      await soundA.setVolumeAsync(newVol);
    }
  };

  const changeVolumeB = async (delta: number) => {
    const newVol = Math.max(0, Math.min(1, volumeB + delta));
    setVolumeB(newVol);
    if (soundB) {
      await soundB.setVolumeAsync(newVol);
    }
  };

  // Save Mix manually when button clicked //
  const handleSaveMix = () => {
    const beatA = getBeatById(selectedBeatAId);
    const beatB = getBeatById(selectedBeatBId);

    if (!beatA && !beatB) {
      console.warn("Select at least one beat before saving.");
      return;
    }

    const title =
      beatA && beatB
        ? `${beatA.title} + ${beatB.title}`
        : beatA?.title || beatB?.title || "Custom Mix";

    const description =
      "Custom cultural mix saved from the mixer screen.";

    // If only one beat is selected, reuse it for both beats //
    const beatAId = beatA?.id ?? beatB?.id ?? "";
    const beatBId = beatB?.id ?? beatA?.id ?? "";

    if (!beatAId && !beatBId) {
      console.warn("Cannot save mix - missing beat IDs.");
      return;
    }

    addMix({
      title,
      description,
      beatAId,
      beatBId,
    });

    router.push("/saved-mixes");
  };

  const renderBeatChip = (beat: Beat, channel: "A" | "B") => {
    const isSelected =
      channel === "A"
        ? beat.id === selectedBeatAId
        : beat.id === selectedBeatBId;

    return (
      <TouchableOpacity
        key={`${channel}_${beat.id}`}
        style={[
          styles.beatChip,
          isSelected && styles.beatChipSelected,
        ]}
        onPress={() => {
          if (channel === "A") {
            setSelectedBeatAId(beat.id);
          } else {
            setSelectedBeatBId(beat.id);
          }
        }}
      >
        <Text
          style={[
            styles.beatChipText,
            isSelected && styles.beatChipTextSelected,
          ]}
        >
          {beat.title}
        </Text>
        <Text style={styles.beatChipCulture}>{beat.culture}</Text>
      </TouchableOpacity>
    );
  };

  const currentBeatA = getBeatById(selectedBeatAId);
  const currentBeatB = getBeatById(selectedBeatBId);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cultural Beats Mixer</Text>
      <Text style={styles.subtitle}>
        Pick two beats and play them together as a mix.
      </Text>

      {/* Beat A */}
      <View style={styles.channelCard}>
        <Text style={styles.channelLabel}>Channel A</Text>
        <Text style={styles.currentBeatText}>
          {currentBeatA ? currentBeatA.title : "No beat selected"}
        </Text>
        <Text style={styles.volumeText}>
          Volume: {Math.round(volumeA * 100)}%
        </Text>
        <View style={styles.volumeRow}>
          <TouchableOpacity
            style={styles.volumeButton}
            onPress={() => changeVolumeA(-0.1)}
          >
            <Text style={styles.volumeButtonText}>-</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.volumeButton}
            onPress={() => changeVolumeA(0.1)}
          >
            <Text style={styles.volumeButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsRow}
        >
          {beats.map((beat) => renderBeatChip(beat, "A"))}
        </ScrollView>
      </View>

      {/* Beat B */}
      <View style={styles.channelCard}>
        <Text style={styles.channelLabel}>Channel B</Text>
        <Text style={styles.currentBeatText}>
          {currentBeatB ? currentBeatB.title : "No beat selected"}
        </Text>
        <Text style={styles.volumeText}>
          Volume: {Math.round(volumeB * 100)}%
        </Text>
        <View style={styles.volumeRow}>
          <TouchableOpacity
            style={styles.volumeButton}
            onPress={() => changeVolumeB(-0.1)}
          >
            <Text style={styles.volumeButtonText}>-</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.volumeButton}
            onPress={() => changeVolumeB(0.1)}
          >
            <Text style={styles.volumeButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsRow}
        >
          {beats.map((beat) => renderBeatChip(beat, "B"))}
        </ScrollView>
      </View>

      {/* Play / Stop buttons */}
      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={[styles.mainButton, styles.playButton]}
          onPress={handlePlayMix}
        >
          <Text style={styles.mainButtonText}>
            {isPlaying ? "Replay Mix" : "Play Mix"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mainButton, styles.stopButton]}
          onPress={handleStopMix}
        >
          <Text style={styles.mainButtonText}>Stop</Text>
        </TouchableOpacity>
      </View>

      {/* Save Mix button */}
      <TouchableOpacity
        style={[styles.mainButton, styles.saveButton]}
        onPress={handleSaveMix}
      >
        <Text style={styles.mainButtonText}>💾 Save Mix</Text>
      </TouchableOpacity>

      {/* Back button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.push("/")}
      >
        <Text style={styles.backButtonText}>⬅ Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050608",
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#cccccc",
    marginBottom: 16,
  },
  channelCard: {
    backgroundColor: "#11141a",
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  channelLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#ff7a00",
    marginBottom: 4,
  },
  currentBeatText: {
    fontSize: 15,
    color: "#ffffff",
    marginBottom: 4,
  },
  volumeText: {
    fontSize: 13,
    color: "#bbbbbb",
  },
  volumeRow: {
    flexDirection: "row",
    marginTop: 6,
    marginBottom: 8,
    gap: 8,
  },
  volumeButton: {
    backgroundColor: "#ff7a00",
    borderRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  volumeButtonText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "700",
  },
  chipsRow: {
    marginTop: 8,
  },
  beatChip: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#444",
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
  },
  beatChipSelected: {
    backgroundColor: "#ff7a00",
    borderColor: "#ff7a00",
  },
  beatChipText: {
    fontSize: 12,
    color: "#dddddd",
    fontWeight: "600",
  },
  beatChipTextSelected: {
    color: "#000000",
  },
  beatChipCulture: {
    fontSize: 11,
    color: "#aaaaaa",
  },
  controlsRow: {
    flexDirection: "row",
    marginTop: 8,
    marginBottom: 8,
    gap: 10,
  },
  mainButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  playButton: {
    backgroundColor: "#ff7a00",
  },
  stopButton: {
    backgroundColor: "#333333",
  },
  saveButton: {
    backgroundColor: "#f97316",
    marginTop: 4,
    marginBottom: 4,
  },
  mainButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  backButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#ff7b29",
  },
  backButtonText: {
    color: "#ff7b29",
    fontSize: 15,
    fontWeight: "600",
  },
});
