"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useRoomStore } from "@/stores/useRoomStore";
import { useUIStore } from "@/stores/useUIStore";
import { computeWallSegments } from "@/lib/geometry/wallMesh";
import { FLOOR_PALETTE } from "@/lib/constants/templates";

export default function RoomMesh() {
  const rooms = useRoomStore((s) => s.rooms);
  const walls = useRoomStore((s) => s.walls);
  const ceilingHeight = useRoomStore((s) => s.ceilingHeight);
  const mode = useUIStore((s) => s.mode);

  const wallSegments = useMemo(() => walls.flatMap((w) => computeWallSegments(w)), [walls]);

  return (
    <group>
      {rooms.map((r, idx) => (
        <mesh
          key={r.id}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[r.x + r.width / 2, 0, r.z + r.depth / 2]}
          receiveShadow
        >
          <planeGeometry args={[r.width, r.depth]} />
          <meshStandardMaterial color={FLOOR_PALETTE[idx % FLOOR_PALETTE.length]} roughness={0.85} />
        </mesh>
      ))}

      {wallSegments.map((seg) => (
        <mesh key={seg.key} position={seg.position} rotation={[0, seg.rotationY, 0]} castShadow receiveShadow>
          <boxGeometry args={seg.size} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
        </mesh>
      ))}

      {mode === "walk" &&
        rooms.map((r) => (
          <mesh
            key={`ceiling-${r.id}`}
            rotation={[Math.PI / 2, 0, 0]}
            position={[r.x + r.width / 2, ceilingHeight, r.z + r.depth / 2]}
          >
            <planeGeometry args={[r.width, r.depth]} />
            <meshStandardMaterial color="#FAFAFA" roughness={1} side={THREE.DoubleSide} />
          </mesh>
        ))}
    </group>
  );
}
