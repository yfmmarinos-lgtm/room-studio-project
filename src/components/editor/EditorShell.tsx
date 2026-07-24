"use client";

import { useEffect, useState } from "react";
import { X, Ruler, Move3d } from "lucide-react";
import Toolbar from "./Toolbar";
import FurnitureSidebar from "./FurnitureSidebar";
import InspectorPanel from "./InspectorPanel";
import FloorPlanEditor from "@/components/viewport2d/FloorPlanEditor";
import Scene from "@/components/viewport3d/Scene";
import Toast from "@/components/ui/Toast";
import { useIsMobile } from "@/lib/useIsMobile";
import { useUIStore } from "@/stores/useUIStore";
import { useRoomStore } from "@/stores/useRoomStore";
import { useFurnitureStore } from "@/stores/useFurnitureStore";
import { useRouter } from "next/navigation";
import { useRoomStoreHasData } from "@/lib/useRoomStoreHasData";

export default function EditorShell() {
  const router = useRouter();
  const { isMobile, containerRef } = useIsMobile(860);
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);

  const mode = useUIStore((s) => s.mode);
  const rooms = useRoomStore((s) => s.rooms);
  const walls = useRoomStore((s) => s.walls);
  const furniture = useFurnitureStore((s) => s.furniture);
  const hasData = useRoomStoreHasData();

  // 直接 /editor にアクセスされた場合（データ未初期化）はホームへ戻す
  useEffect(() => {
    if (!hasData) router.replace("/");
  }, [hasData, router]);

  if (!hasData) return null;

  return (
    <div ref={containerRef} className="relative w-full h-full flex flex-col bg-bgSoft">
      <Toolbar isMobile={isMobile} onOpenLeftPanel={() => setLeftOpen(true)} onOpenRightPanel={() => setRightOpen(true)} />

      <div className="flex-1 flex overflow-hidden relative">
        {!isMobile && mode !== "walk" && (
          <div className="w-60 flex-shrink-0 border-r border-black/[0.08]">
            <FurnitureSidebar />
          </div>
        )}

        <div className="flex-1 p-3 relative">
          {mode === "2d" && <FloorPlanEditor />}
          <Scene visible={mode !== "2d"} />
        </div>

        {!isMobile && mode !== "walk" && (
          <div className="w-64 flex-shrink-0 border-l border-black/[0.08]">
            <InspectorPanel />
          </div>
        )}

        {isMobile && leftOpen && mode !== "walk" && (
          <div className="absolute inset-0 z-40 flex" onClick={() => setLeftOpen(false)}>
            <div className="absolute inset-0 bg-black/30" />
            <div className="relative w-64 h-full bg-white" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-3 py-2 border-b border-black/[0.08]">
                <span className="text-xs font-semibold text-textMuted">家具カタログ</span>
                <button onClick={() => setLeftOpen(false)}>
                  <X size={16} className="text-textMuted" />
                </button>
              </div>
              <FurnitureSidebar />
            </div>
          </div>
        )}

        {isMobile && rightOpen && mode !== "walk" && (
          <div className="absolute inset-0 z-40 flex justify-end" onClick={() => setRightOpen(false)}>
            <div className="absolute inset-0 bg-black/30" />
            <div className="relative w-64 h-full bg-white" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-3 py-2 border-b border-black/[0.08]">
                <span className="text-xs font-semibold text-textMuted">設定</span>
                <button onClick={() => setRightOpen(false)}>
                  <X size={16} className="text-textMuted" />
                </button>
              </div>
              <InspectorPanel />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 px-3 py-2 border-t border-black/[0.08] text-xs overflow-x-auto bg-white/70 backdrop-blur-xl text-textMuted">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <Ruler size={13} /> 部屋数: {rooms.length} / 家具数: {furniture.length}
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <Move3d size={13} />
          {mode === "3d"
            ? "家具をドラッグで移動・空白部分でカメラ回転"
            : mode === "2d"
            ? "クリックで選択・ドラッグで編集"
            : "歩いて部屋を体感できます"}
        </div>
      </div>

      <Toast />
    </div>
  );
}
