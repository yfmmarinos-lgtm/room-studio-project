import { create } from "zustand";
import { nextId } from "@/lib/idGenerator";
import type { FurnitureCatalogItem, PlacedFurniture } from "@/types/furniture";

interface FurnitureState {
  furniture: PlacedFurniture[];
  selectedId: string | null;

  loadFurniture: (list: PlacedFurniture[]) => void;
  clearAll: () => void;
  select: (id: string | null) => void;

  addFurniture: (item: FurnitureCatalogItem, position: { x: number; z: number }) => string;
  commitMove: (id: string, x: number, z: number, rotationY?: number) => void;
  quickRotate: (id: string, deltaDeg: number) => void;
  setRotationDeg: (id: string, deg: number) => void;
  setScale: (id: string, scale: number) => void;
  setElevation: (id: string, elevation: number) => void;
  duplicate: (id: string) => void;
  remove: (id: string) => void;
}

export const useFurnitureStore = create<FurnitureState>((set, get) => ({
  furniture: [],
  selectedId: null,

  loadFurniture: (list) => set({ furniture: list, selectedId: null }),
  clearAll: () => set({ furniture: [], selectedId: null }),
  select: (id) => set({ selectedId: id }),

  addFurniture: (item, position) => {
    const id = nextId("furn");
    const instance: PlacedFurniture = {
      id,
      catalogId: item.id,
      name: item.name,
      color: item.color,
      size: item.size,
      position,
      rotationY: 0,
      scale: 1,
      elevation: 0,
    };
    set((s) => ({ furniture: [...s.furniture, instance], selectedId: id }));
    return id;
  },

  commitMove: (id, x, z, rotationY) =>
    set((s) => ({
      furniture: s.furniture.map((f) =>
        f.id === id ? { ...f, position: { x, z }, rotationY: rotationY ?? f.rotationY } : f
      ),
    })),

  quickRotate: (id, deltaDeg) =>
    set((s) => ({
      furniture: s.furniture.map((f) =>
        f.id === id ? { ...f, rotationY: f.rotationY + (deltaDeg * Math.PI) / 180 } : f
      ),
    })),

  setRotationDeg: (id, deg) =>
    set((s) => ({
      furniture: s.furniture.map((f) => (f.id === id ? { ...f, rotationY: (deg * Math.PI) / 180 } : f)),
    })),

  setScale: (id, scale) =>
    set((s) => ({ furniture: s.furniture.map((f) => (f.id === id ? { ...f, scale } : f)) })),

  setElevation: (id, elevation) =>
    set((s) => ({ furniture: s.furniture.map((f) => (f.id === id ? { ...f, elevation } : f)) })),

  duplicate: (id) => {
    const original = get().furniture.find((f) => f.id === id);
    if (!original) return;
    const copy: PlacedFurniture = {
      ...original,
      id: nextId("furn"),
      position: { x: original.position.x + 0.3, z: original.position.z + 0.3 },
    };
    set((s) => ({ furniture: [...s.furniture, copy], selectedId: copy.id }));
  },

  remove: (id) =>
    set((s) => ({
      furniture: s.furniture.filter((f) => f.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),
}));
