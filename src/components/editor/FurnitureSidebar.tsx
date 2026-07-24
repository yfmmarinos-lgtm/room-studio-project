"use client";

import { useEffect, useState } from "react";
import { Search, Plus, Sofa } from "lucide-react";
import { CATEGORIES } from "@/lib/constants/templates";
import type { FurnitureCategory } from "@/types/furniture";
import { useCatalogStore } from "@/stores/useCatalogStore";
import { useFurnitureStore } from "@/stores/useFurnitureStore";
import { useRoomStore } from "@/stores/useRoomStore";
import { useUIStore } from "@/stores/useUIStore";

export default function FurnitureSidebar() {
  const items = useCatalogStore((s) => s.items);
  const hydrateFromStorage = useCatalogStore((s) => s.hydrateFromStorage);
  const addFurniture = useFurnitureStore((s) => s.addFurniture);
  const rooms = useRoomStore((s) => s.rooms);
  const setMode = useUIStore((s) => s.setMode);

  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<FurnitureCategory>("sofa");

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const filtered = items.filter((f) => f.category === activeCat && f.name.toLowerCase().includes(query.toLowerCase()));

  const handleAdd = (itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    if (!item || rooms.length === 0) return;
    const room = rooms[0];
    addFurniture(item, { x: room.x + room.width / 2, z: room.z + room.depth / 2 });
    setMode("3d");
  };

  return (
    <div className="w-full h-full flex flex-col gap-3 p-3 overflow-y-auto">
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-black/[0.08] bg-white">
        <Search size={14} className="text-textMuted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="家具を検索"
          className="flex-1 text-xs outline-none bg-transparent text-[#1D1D1F]"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCat(c.id)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
              activeCat === c.id ? "bg-accent text-white" : "bg-white text-textMuted border border-black/[0.08]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 mt-1">
        {filtered.map((item) => (
          <div key={item.id} className="flex items-center gap-2.5 p-2.5 rounded-xl border border-black/[0.08] bg-white">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${item.color}22` }}>
              <Sofa size={16} style={{ color: item.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium truncate text-[#1D1D1F]">{item.name}</div>
              <div className="text-[10px] truncate text-textMuted">
                {item.brand} ・ ¥{item.price.toLocaleString()}
              </div>
            </div>
            <button onClick={() => handleAdd(item.id)} className="p-1.5 rounded-lg flex-shrink-0 bg-accent">
              <Plus size={13} color="#fff" />
            </button>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-[11px] text-center py-4 text-textMuted">該当する家具がありません</div>}
      </div>

      <div className="text-[11px] text-textMuted">
        + をタップで部屋に追加。3D画面でドラッグして移動、壁に近づけると自動でスナップします。
      </div>
    </div>
  );
}
