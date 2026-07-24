"use client";

import { useRef } from "react";
import { useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import * as THREE from "three";
import type { PlacedFurniture } from "@/types/furniture";
import { useFurnitureStore } from "@/stores/useFurnitureStore";
import { useRoomStore } from "@/stores/useRoomStore";
import { useUIStore } from "@/stores/useUIStore";
import { nearestWallSnap } from "@/lib/geometry/collision";

const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const raycaster = new THREE.Raycaster();

export default function FurnitureObject({ furniture }: { furniture: PlacedFurniture }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { camera, gl } = useThree();

  const select = useFurnitureStore((s) => s.select);
  const selectedId = useFurnitureStore((s) => s.selectedId);
  const commitMove = useFurnitureStore((s) => s.commitMove);
  const walls = useRoomStore((s) => s.walls);
  const setIsDraggingFurniture = useUIStore((s) => s.setIsDraggingFurniture);
  const isSelected = selectedId === furniture.id;

  const pendingRef = useRef<{ x: number; z: number; rotationY: number } | null>(null);

  const getNDC = (clientX: number, clientY: number) => {
    const rect = gl.domElement.getBoundingClientRect();
    return new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    select(furniture.id);
    setIsDraggingFurniture(true);

    const onMove = (ev: PointerEvent) => {
      const ndc = getNDC(ev.clientX, ev.clientY);
      raycaster.setFromCamera(ndc, camera);
      const point = new THREE.Vector3();
      const hit = raycaster.ray.intersectPlane(groundPlane, point);
      if (!hit) return;

      let x = point.x;
      let z = point.z;
      let rotationY = furniture.rotationY;
      const snapRes = nearestWallSnap(walls, { x, z }, furniture.size.depth * furniture.scale);
      if (snapRes) {
        x = snapRes.x;
        z = snapRes.z;
        rotationY = snapRes.rotationY;
      }

      if (meshRef.current) {
        meshRef.current.position.x = x;
        meshRef.current.position.z = z;
        meshRef.current.rotation.y = rotationY;
      }
      pendingRef.current = { x, z, rotationY };
    };

    const onUp = () => {
      setIsDraggingFurniture(false);
      if (pendingRef.current) {
        commitMove(furniture.id, pendingRef.current.x, pendingRef.current.z, pendingRef.current.rotationY);
        pendingRef.current = null;
      }
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const width = furniture.size.width * furniture.scale;
  const height = furniture.size.height * furniture.scale;
  const depth = furniture.size.depth * furniture.scale;
  const y = furniture.elevation + height / 2;

  return (
    <mesh
      ref={meshRef}
      position={[furniture.position.x, y, furniture.position.z]}
      rotation={[0, furniture.rotationY, 0]}
      onPointerDown={handlePointerDown}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color={furniture.color} roughness={0.6} />
      {isSelected && <Edges scale={1.02} color="#0071E3" />}
    </mesh>
  );
}
