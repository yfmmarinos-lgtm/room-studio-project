"use client";

import { useEffect, useMemo } from "react";
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useRoomStore } from "@/stores/useRoomStore";
import { useUIStore } from "@/stores/useUIStore";

export default function DollhouseControls() {
  const rooms = useRoomStore((s) => s.rooms);
  const { camera } = useThree();
  const isDraggingFurniture = useUIStore((s) => s.isDraggingFurniture);

  const roomsKey = rooms.map((r) => `${r.x},${r.z},${r.width},${r.depth}`).join("|");

  const { target, radius } = useMemo(() => {
    if (rooms.length === 0) return { target: [0, 0.4, 0] as [number, number, number], radius: 9 };
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    rooms.forEach((r) => {
      minX = Math.min(minX, r.x);
      maxX = Math.max(maxX, r.x + r.width);
      minZ = Math.min(minZ, r.z);
      maxZ = Math.max(maxZ, r.z + r.depth);
    });
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    const diag = Math.max(6, Math.hypot(maxX - minX, maxZ - minZ) * 1.1);
    return { target: [cx, 0.4, cz] as [number, number, number], radius: diag };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomsKey]);

  useEffect(() => {
    camera.position.set(target[0] + radius * 0.6, target[1] + radius * 0.6, target[2] + radius * 0.6);
    camera.lookAt(target[0], target[1], target[2]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target[0], target[1], target[2], radius]);

  return (
    <OrbitControls
      target={target}
      enabled={!isDraggingFurniture}
      minDistance={1.5}
      maxDistance={40}
      maxPolarAngle={Math.PI / 2 - 0.02}
      enablePan={false}
    />
  );
}
