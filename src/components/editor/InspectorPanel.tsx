"use client";

import { useEffect, useState } from "react";
import { Settings2, Palette, Sun, RotateCcw, RotateCw, Maximize2, ArrowUpDown, Copy, Trash2 } from "lucide-react";
import GlassPanel from "@/components/ui/GlassPanel";
import { useFurnitureStore } from "@/stores/useFurnitureStore";

export default function InspectorPanel() {
  const [tab, setTab] = useState<"room" | "object">("object");

  const furniture = useFurnitureStore((s) => s.furniture);
  const selectedId = useFurnitureStore((s) => s.selectedId);
  const quickRotate = useFurnitureStore((s) => s.quickRotate);
  const setRotationDeg = useFurnitureStore((s) => s.setRotationDeg);
  const setScale = useFurnitureStore((s) => s.setScale);
  const setElevation = useFurnitureStore((s) => s.setElevation);
  const duplicate = useFurnitureStore((s) => s.duplicate);
  const remove = useFurnitureStore((s) => s.remove);

  const selected = furniture.find((f) => f.id === selectedId) || null;

  useEffect(() => {
    if (selected) setTab("object");
  }, [selected?.id]);

  return (
    <div className="w-full h-full flex flex-col p-3 overflow-y-auto">
      <div className="flex items-center gap-1 rounded-xl p-1 mb-3 bg-bgSoft">
        {(["room", "object"] as const).map((key) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === key ? "bg-white text-[#1D1D1F] shadow-sm" : "text-textMuted"
            }`}
          >
            {key === "room" ? "部屋設定" : "家具設定"}
          </button>
        ))}
      </div>

      {tab === "room" ? (
        <div className="flex flex-col gap-3">
          <GlassPanel className="p-3 flex items-center gap-2">
            <Palette size={14} className="text-textMuted" />
            <span className="text-xs text-[#1D1D1F]">床・壁の素材（写真アップロード対応は今後拡張予定）</span>
          </GlassPanel>
          <GlassPanel className="p-3 flex items-center gap-2">
            <Sun size={14} className="text-textMuted" />
            <span className="text-xs text-[#1D1D1F]">照明プリセット（今後拡張予定）</span>
          </GlassPanel>
        </div>
      ) : selected ? (
        <GlassPanel className="p-3 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Settings2 size={14} className="text-textMuted" />
            <span className="text-xs font-medium text-[#1D1D1F]">{selected.name}</span>
          </div>
          <div className="text-[11px] text-textMuted">
            位置: ({selected.position.x.toFixed(2)}, {selected.position.z.toFixed(2)})
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] text-textMuted">回転: {Math.round((selected.rotationY * 180) / Math.PI)}°</span>
            <input
              type="range"
              min="-180"
              max="180"
              step="1"
              value={Math.round((selected.rotationY * 180) / Math.PI)}
              onChange={(e) => setRotationDeg(selected.id, Number(e.target.value))}
              className="w-full"
            />
            <div className="flex gap-2">
              <button
                onClick={() => quickRotate(selected.id, -90)}
                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] border border-black/[0.08] text-[#1D1D1F]"
              >
                <RotateCcw size={12} /> -90°
              </button>
              <button
                onClick={() => quickRotate(selected.id, 90)}
                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] border border-black/[0.08] text-[#1D1D1F]"
              >
                <RotateCw size={12} /> +90°
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 pt-2 border-t border-black/[0.08]">
            <span className="text-[11px] flex items-center gap-1 text-textMuted">
              <Maximize2 size={11} /> サイズ: {Math.round(selected.scale * 100)}%
            </span>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.05"
              value={selected.scale}
              onChange={(e) => setScale(selected.id, Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="flex flex-col gap-1.5 pt-2 border-t border-black/[0.08]">
            <span className="text-[11px] flex items-center gap-1 text-textMuted">
              <ArrowUpDown size={11} /> 設置高さ: {selected.elevation.toFixed(2)} m
            </span>
            <input
              type="range"
              min="0"
              max="2"
              step="0.05"
              value={selected.elevation}
              onChange={(e) => setElevation(selected.id, Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="flex gap-2 pt-2 border-t border-black/[0.08]">
            <button
              onClick={() => duplicate(selected.id)}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-medium border border-black/[0.08] text-[#1D1D1F]"
            >
              <Copy size={12} /> コピー
            </button>
            <button
              onClick={() => remove(selected.id)}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-medium text-red-500 bg-red-500/10"
            >
              <Trash2 size={12} /> 削除
            </button>
          </div>
        </GlassPanel>
      ) : (
        <GlassPanel className="p-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Settings2 size={14} className="text-textMuted" />
            <span className="text-xs text-[#1D1D1F]">オブジェクト未選択</span>
          </div>
          <div className="text-[11px] text-textMuted">3D画面で家具をクリックすると、ここに設定が表示されます。</div>
        </GlassPanel>
      )}
    </div>
  );
}
