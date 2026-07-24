import { create } from "zustand";

export type EditorMode = "2d" | "3d" | "walk";

interface UIState {
  mode: EditorMode;
  setMode: (mode: EditorMode) => void;

  showFurnitureIn2D: boolean;
  toggleShowFurnitureIn2D: () => void;

  isDraggingFurniture: boolean;
  setIsDraggingFurniture: (v: boolean) => void;

  currentRoomLabel: string;
  setCurrentRoomLabel: (label: string) => void;

  toast: string;
  showToast: (message: string) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useUIStore = create<UIState>((set) => ({
  mode: "3d",
  setMode: (mode) => set({ mode }),

  showFurnitureIn2D: false,
  toggleShowFurnitureIn2D: () => set((s) => ({ showFurnitureIn2D: !s.showFurnitureIn2D })),

  isDraggingFurniture: false,
  setIsDraggingFurniture: (v) => set({ isDraggingFurniture: v }),

  currentRoomLabel: "",
  setCurrentRoomLabel: (label) => set({ currentRoomLabel: label }),

  toast: "",
  showToast: (message) => {
    set({ toast: message });
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => set({ toast: "" }), 2200);
  },
}));
