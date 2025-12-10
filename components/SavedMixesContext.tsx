import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

export type SavedMix = {
  id: string;
  title: string;
  description: string;
  beatAId: string;
  beatBId: string;
};

type SavedMixesContextType = {
  savedMixes: SavedMix[];
  addMix: (data: {
    title: string;
    description: string;
    beatAId: string;
    beatBId: string;
  }) => void;
  deleteMix: (id: string) => void;
};

// No initial mixes. Start empty. //
const SavedMixesContext = createContext<SavedMixesContextType | undefined>(
  undefined
);

export const SavedMixesProvider = ({ children }: { children: ReactNode }) => {
  const [savedMixes, setSavedMixes] = useState<SavedMix[]>([]);

  const addMix: SavedMixesContextType["addMix"] = ({
    title,
    description,
    beatAId,
    beatBId,
  }) => {
    const id = `mix_${Date.now()}`;
    setSavedMixes((prev) => [
      ...prev,
      { id, title, description, beatAId, beatBId },
    ]);
  };

  const deleteMix = (id: string) => {
    setSavedMixes((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <SavedMixesContext.Provider
      value={{ savedMixes, addMix, deleteMix }}
    >
      {children}
    </SavedMixesContext.Provider>
  );
};

export const useSavedMixes = (): SavedMixesContextType => {
  const ctx = useContext(SavedMixesContext);
  if (!ctx) {
    throw new Error(
      "useSavedMixes must be used within a SavedMixesProvider"
    );
  }
  return ctx;
};
