// app/beats-library.tsx

import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { Audio, AVPlaybackSource } from "expo-av";
import beatsData from "@/data/beats.json";
import { LOCAL_AUDIO_MAP } from "@/data/localAudioMap";

type Beat = {
  id: string;
  title: string;
  description: string;
  culture: string;
  tags: string[];
  audioKey: string;
};

// Prevent crash when fields are missing //

const safeLower = (value: any): string =>
  typeof value === "string" ? value.toLowerCase() : "";


const CULTURES = [
  "All Cultures",
  "African",
  "American",
  "Arabic",
  "Chinese",
  "Indian Classical",
  "Russian",
];

export default function BeatsLibraryPage() {
  const router = useRouter();

  const [searchText, setSearchText] = useState("");
  const [selectedCulture, setSelectedCulture] =
    useState<string>("All Cultures");
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  const beats = beatsData as Beat[];

  // Clean up audio //
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);


  // Filter beats based on search + culture //
const filteredBeats = useMemo(() => {
  const text = safeLower(searchText.trim());
  const selectedCultureLower = safeLower(selectedCulture);

  return (beats || []).filter((beat) => {
    if (!beat) return false;

    const title = safeLower(beat.title);
    const desc = safeLower(beat.description);
    const audioKey = safeLower(beat.audioKey);
    const culture = safeLower(beat.culture);
    const tagsArray = Array.isArray(beat.tags) ? beat.tags : [];

    const matchesSearch =
      text.length === 0 ||
      title.includes(text) ||
      desc.includes(text) ||
      audioKey.includes(text) ||
      tagsArray.some((tag) => safeLower(tag).includes(text));

    const matchesCulture =
      selectedCultureLower === safeLower("All Cultures") ||
      culture === selectedCultureLower;

    return matchesSearch && matchesCulture;
  });
}, [beats, searchText, selectedCulture]);




  const handlePlayBeat = async (beat: Beat) => {
    const source: AVPlaybackSource | undefined =
      LOCAL_AUDIO_MAP[beat.audioKey];

    if (!source) {
      console.warn("No audio source for key:", beat.audioKey);
      return;
    }

    try {
      // Stop and unload previous sound //
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        source
      );
      setSound(newSound);
      await newSound.playAsync();
    } catch (error) {
      console.error("Error playing sound:", error);
    }
  };

  // For now kept it simple – just navigate to mixer //
  const handleSelectBeat = (beat: Beat) => {
    router.push({
      pathname: "/(tabs)/mixer-screen",
      params: {
        beatId: beat.id,
        title: beat.title,
        audioKey: beat.audioKey,
      },
    } as any);
  };

  const renderBeatItem = ({ item }: { item: Beat }) => (
    <View style={styles.beatCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.beatTitle}>{item.title}</Text>
        <Text style={styles.beatDescription}>
          {item.description}
        </Text>
      </View>

      <View style={styles.beatActions}>
        <TouchableOpacity
          style={styles.smallButton}
          onPress={() => handlePlayBeat(item)}
        >
          <Text style={styles.smallButtonText}>Play</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.smallButton}
          onPress={() => handleSelectBeat(item)}
        >
          <Text style={styles.smallButtonText}>Select</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Title + subtitle */}
      <Text style={styles.title}>Beats Library</Text>
      <Text style={styles.subtitle}>
        Browse and select beats that you want to mix.
      </Text>

      {/* Search Beats */}
      <Text style={styles.label}>Search Beats</Text>
      <TextInput
        style={styles.input}
        placeholder="Type beat name, e.g. Dhol, Tabla..."
        placeholderTextColor="#777"
        value={searchText}
        onChangeText={setSearchText}
      />

      {/* Filter by Culture */}
      <Text style={styles.label}>Filter by Culture</Text>
      <View style={styles.cultureRow}>
        {CULTURES.map((culture) => {
          const isSelected = selectedCulture === culture;
          return (
            <TouchableOpacity
              key={culture}
              style={[
                styles.cultureChip,
                isSelected && styles.cultureChipSelected,
              ]}
              onPress={() => setSelectedCulture(culture)}
            >
              <Text
                style={[
                  styles.cultureChipText,
                  isSelected && styles.cultureChipTextSelected,
                ]}
              >
                {culture}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Beat cards */}
      <FlatList
        data={filteredBeats}
        keyExtractor={(item) => item.id}
        renderItem={renderBeatItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No beats match your filters yet. Try a different
            name or culture.
          </Text>
        }
      />

      {/* Back to Home */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.push("/")}
      >
        <Text style={styles.backButtonText}>
          ⬅ Back to Home
        </Text>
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
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#1b1f24",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: "#ffffff",
    marginBottom: 12,
  },
  cultureRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 16,
  },
  cultureChip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#444",
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  cultureChipSelected: {
    backgroundColor: "#ff7a00",
    borderColor: "#ff7a00",
  },
  cultureChipText: {
    fontSize: 12,
    color: "#dddddd",
  },
  cultureChipTextSelected: {
    color: "#000000",
    fontWeight: "600",
  },
  beatCard: {
    backgroundColor: "#11141a",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    flexDirection: "row",
  },
  beatTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  beatDescription: {
    fontSize: 13,
    color: "#bbbbbb",
    marginTop: 4,
  },
  beatActions: {
    justifyContent: "center",
    alignItems: "flex-end",
    marginLeft: 12,
    gap: 8,
  },
  smallButton: {
    backgroundColor: "#ff7a00",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  smallButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#000000",
  },
  listContent: {
    paddingBottom: 80,
  },
  emptyText: {
    color: "#888",
    textAlign: "center",
    marginTop: 24,
    fontSize: 13,
  },
  backButton: {
    marginTop: 8,
    marginBottom: 16,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#888",
  },
  backButtonText: {
    color: "#ff7b29",
    fontSize: 15,
    fontWeight: "600",
  },
});
