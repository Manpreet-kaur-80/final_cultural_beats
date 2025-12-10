import React from "react";
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from "react-native";
import { useRouter } from "expo-router";

type Props = {
  text?: string;
  onPress?: () => void;
  style?: ViewStyle;
};

export default function BackHomeButton({
  text = "⬅ Back Home",
  onPress,
  style,
}: Props) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={onPress || (() => router.push("/"))}
    >
      <Text style={styles.text}>{text}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#ff7a00",
    backgroundColor: "#0c0f1c", 
    marginTop: 16,
    marginBottom: 16,
  },
  text: {
    color: "#ff7a00",
    fontSize: 15,
    fontWeight: "700",
  },
});
