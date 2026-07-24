"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useRoomStore } from "@/stores/useRoomStore";
import { useUIStore } from "@/stores/useUIStore";
import { resolveWalkCollision, pointInRect } from "@/lib/geometry/collision";
import { walkInput, resetWalkInput } from "@/lib/walkInput";

const WALK_SPEED = 2.2;
const WALK_RADIUS = 0.3;

export default function WalkControls() {
  const { camera, gl } = useThree();
  const rooms = useRoomStore((s) => s.rooms);
  const walls = useRoomStore((s) => s.walls);
  const setCurrentRoomLabel = useUIStore((s) => s.setCurrentRoomLabel);

  const posRef = useRef({ x: 0, z: 0 });
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const lastRoomLabelRef = useRef("");
  const forwardVec = useRef(new THREE.Vector3()).current;
  const rightVec = useRef(new THREE.Vector3()).current;

  useEffect(() => {
    camera.rotation.order = "YXZ";
    resetWalkInput();

    // 部屋に入った瞬間、壁ではなく部屋の中心方向を向くようにスポーンする
    if (rooms.length > 0) {
      const r = rooms[0];
      const inset = Math.min(1.0, r.width * 0.3, r.depth * 0.3);
      const spawnX = r.x + inset;
      const spawnZ = r.z + r.depth / 2;
      const centerX = r.x + r.width / 2;
      const centerZ = r.z + r.depth / 2;
      posRef.current = { x: spawnX, z: spawnZ };

      const tempObj = new THREE.Object3D();
      tempObj.position.set(spawnX, 1.6, spawnZ);
      tempObj.lookAt(centerX, 1.6, centerZ);
      yawRef.current = tempObj.rotation.y;
      pitchRef.current = 0;
    }

    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      walkInput.look.dragging = true;
      walkInput.look.lastX = e.clientX;
      walkInput.look.lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!walkInput.look.dragging) return;
      const dx = e.clientX - walkInput.look.lastX;
      const dy = e.clientY - walkInput.look.lastY;
      walkInput.look.lastX = e.clientX;
      walkInput.look.lastY = e.clientY;
      yawRef.current -= dx * 0.004;
      pitchRef.current = Math.min(Math.max(pitchRef.current - dy * 0.004, -1.2), 1.2);
    };
    const onPointerUp = () => {
      walkInput.look.dragging = false;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      walkInput.keys[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      walkInput.keys[e.key.toLowerCase()] = false;
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      resetWalkInput();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, delta) => {
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;

    let moveX = 0;
    let moveZ = 0;
    if (walkInput.keys["w"] || walkInput.keys["arrowup"]) moveZ += 1;
    if (walkInput.keys["s"] || walkInput.keys["arrowdown"]) moveZ -= 1;
    if (walkInput.keys["d"] || walkInput.keys["arrowright"]) moveX += 1;
    if (walkInput.keys["a"] || walkInput.keys["arrowleft"]) moveX -= 1;
    if (walkInput.joystick.active) {
      moveZ += walkInput.joystick.dz;
      moveX += walkInput.joystick.dx;
    }

    if (moveX !== 0 || moveZ !== 0) {
      const len = Math.hypot(moveX, moveZ) || 1;
      moveX /= len;
      moveZ /= len;
      camera.getWorldDirection(forwardVec);
      forwardVec.y = 0;
      forwardVec.normalize();
      rightVec.crossVectors(forwardVec, camera.up).normalize();
      const dt = Math.min(delta, 0.05);
      const dx = (forwardVec.x * moveZ + rightVec.x * moveX) * WALK_SPEED * dt;
      const dz = (forwardVec.z * moveZ + rightVec.z * moveX) * WALK_SPEED * dt;
      posRef.current = resolveWalkCollision({ x: posRef.current.x + dx, z: posRef.current.z + dz }, walls, WALK_RADIUS);
    }

    camera.position.set(posRef.current.x, 1.6, posRef.current.z);

    const found = rooms.find((r) => pointInRect(posRef.current, r));
    const label = found ? found.name : "";
    if (label !== lastRoomLabelRef.current) {
      lastRoomLabelRef.current = label;
      setCurrentRoomLabel(label);
    }
  });

  return null;
}
