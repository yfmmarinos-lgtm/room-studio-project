"use client";

import { Canvas } from "@react-three/fiber";
import { useUIStore } from "@/stores/useUIStore";
import RoomMesh from "./RoomMesh";
import FurnitureLayer from "./FurnitureLayer";
import DollhouseControls from "./DollhouseControls";
import WalkControls from "./WalkControls";
import VirtualJoystick from "./VirtualJoystick";
import WebglErrorBoundary from "@/components/ui/WebglErrorBoundary";
import { Footprints } from "lucide-react";

interface SceneProps {
  visible: boolean;
}

/**
 * 2D/3D/Walkのタブ切替の度にCanvas(WebGLコンテキスト)を破棄・再生成すると、
 * モバイル端末でコンテキスト生成に失敗し画面が真っ白になることがあるため、
 * このコンポーネントは常にマウントしたままにし、表示/非表示はCSSで切り替える。
 */
export default function Scene({ visible }: SceneProps) {
  const mode = useUIStore((s) => s.mode);
  const currentRoomLabel = useUIStore((s) => s.currentRoomLabel);

  return (
    <div
      id="room3d-mount"
      className="relative w-full h-full rounded-2xl overflow-hidden touch-none"
      style={{ display: visible ? "block" : "none", background: mode === "walk" ? "#CFE3F5" : "#F5F5F7" }}
    >
      <WebglErrorBoundary
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-center px-6 bg-bgSoft">
            <span className="text-sm font-medium text-[#1D1D1F]">3D表示を初期化できませんでした</span>
            <span className="text-xs text-textMuted">
              お使いの端末やブラウザの制限により、3D表示が利用できない場合があります。ページを再読み込みしてお試しください。
            </span>
          </div>
        }
      >
        <Canvas shadows gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} camera={{ fov: 50, near: 0.05, far: 200 }}>
          <ambientLight intensity={0.65} />
          <directionalLight
            position={[6, 10, 5]}
            intensity={0.9}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-12}
            shadow-camera-right={12}
            shadow-camera-top={12}
            shadow-camera-bottom={-12}
          />
          <RoomMesh />
          <FurnitureLayer />
          {mode === "walk" ? <WalkControls /> : <DollhouseControls />}
        </Canvas>
      </WebglErrorBoundary>

      {mode === "walk" && (
        <>
          <VirtualJoystick />
          <div className="absolute top-2 left-2 text-[11px] px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 bg-white/70 backdrop-blur text-textMuted">
            <Footprints size={12} /> PC: WASD移動+ドラッグで視点 / スマホ: 左下スティック+スワイプ視点
          </div>
          {currentRoomLabel && (
            <div className="absolute top-2 right-2 text-xs font-medium px-3 py-1.5 rounded-lg bg-accent text-white">
              現在: {currentRoomLabel}
            </div>
          )}
        </>
      )}
    </div>
  );
}
