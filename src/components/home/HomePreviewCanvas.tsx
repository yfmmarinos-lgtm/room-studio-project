"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

function RotatingRoom() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) groupRef.current.rotation.y += 0.0035;
  });

  return (
    <group ref={groupRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.6, 2.6]} />
        <meshStandardMaterial color="#E8DCC8" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.6, -1.3]}>
        <planeGeometry args={[2.6, 1.2]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.7, 0.4, 0.4]} />
        <meshStandardMaterial color="#0071E3" roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function HomePreviewCanvas() {
  return (
    <Canvas
      camera={{ position: [3.2, 2.6, 3.2], fov: 40 }}
      onCreated={({ camera }) => camera.lookAt(0, 0.4, 0)}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 5, 2]} intensity={0.7} />
      <RotatingRoom />
    </Canvas>
  );
}
