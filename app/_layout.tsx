import { Stack } from "expo-router";
import { SavedMixesProvider } from "@/components/SavedMixesContext";

export default function RootLayout() {
  return (
    <SavedMixesProvider>
      <Stack />
    </SavedMixesProvider>
  );
}
