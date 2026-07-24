import { create } from "zustand";
import type { FurnitureCatalogItem } from "@/types/furniture";
import baseCatalog from "@/data/furniture-catalog.json";

const CUSTOM_CATALOG_KEY = "roomStudioCustomCatalog";

function loadCustomItems(): FurnitureCatalogItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_CATALOG_KEY);
    return raw ? (JSON.parse(raw) as FurnitureCatalogItem[]) : [];
  } catch {
    return [];
  }
}

function persistCustomItems(items: FurnitureCatalogItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CUSTOM_CATALOG_KEY, JSON.stringify(items));
}

interface CatalogState {
  items: FurnitureCatalogItem[];
  hydrateFromStorage: () => void;
  /** 実在の商品情報などを新規登録する（商品名・メーカー・価格・サイズ・画像URL・商品URL・将来のGLB URLを保持） */
  addCustomItem: (item: FurnitureCatalogItem) => void;
  removeCustomItem: (id: string) => void;
}

export const useCatalogStore = create<CatalogState>((set, get) => ({
  items: baseCatalog as FurnitureCatalogItem[],

  hydrateFromStorage: () => {
    const custom = loadCustomItems();
    if (custom.length > 0) {
      set({ items: [...(baseCatalog as FurnitureCatalogItem[]), ...custom] });
    }
  },

  addCustomItem: (item) => {
    const custom = loadCustomItems().filter((c) => c.id !== item.id);
    const updated = [...custom, item];
    persistCustomItems(updated);
    set({ items: [...(baseCatalog as FurnitureCatalogItem[]), ...updated] });
  },

  removeCustomItem: (id) => {
    const updated = loadCustomItems().filter((c) => c.id !== id);
    persistCustomItems(updated);
    set({ items: [...(baseCatalog as FurnitureCatalogItem[]), ...updated] });
  },
}));
