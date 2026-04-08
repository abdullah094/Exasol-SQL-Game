import { create } from "zustand";

interface ConnectionInfo {
  host: string;
  port: number;
  schema: string;
}

interface AppState {
  connected: boolean;
  connectionInfo: ConnectionInfo | null;
  datasetsLoaded: boolean;
  completedChallenges: string[];

  setConnected: (info: ConnectionInfo) => void;
  setDisconnected: () => void;
  setDatasetsLoaded: (loaded: boolean) => void;
  completeChallenge: (id: string) => void;
  isCompleted: (id: string) => boolean;
  isLevelUnlocked: (difficulty: string) => boolean;
}

const STORAGE_KEY = "exasol-space-explorer-progress";

function loadProgress(): string[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveProgress(completed: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
}

export const useAppStore = create<AppState>((set, get) => ({
  connected: false,
  connectionInfo: null,
  datasetsLoaded: false,
  completedChallenges: loadProgress(),

  setConnected: (info) => set({ connected: true, connectionInfo: info }),
  setDisconnected: () =>
    set({ connected: false, connectionInfo: null, datasetsLoaded: false }),
  setDatasetsLoaded: (loaded) => set({ datasetsLoaded: loaded }),

  completeChallenge: (id) => {
    const current = get().completedChallenges;
    if (!current.includes(id)) {
      const updated = [...current, id];
      saveProgress(updated);
      set({ completedChallenges: updated });
    }
  },

  isCompleted: (id) => get().completedChallenges.includes(id),

  isLevelUnlocked: (difficulty) => {
    const completed = get().completedChallenges;
    if (difficulty === "easy") return true;
    if (difficulty === "medium") {
      const easyDone = [1, 2, 3, 4, 5].every((n) =>
        completed.includes(`easy_0${n}`)
      );
      return easyDone;
    }
    if (difficulty === "hard") {
      const mediumDone = [1, 2, 3, 4, 5].every((n) =>
        completed.includes(`medium_0${n}`)
      );
      return mediumDone;
    }
    return false;
  },
}));
