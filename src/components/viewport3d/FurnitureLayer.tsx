"use client";

import { useFurnitureStore } from "@/stores/useFurnitureStore";
import FurnitureObject from "./FurnitureObject";

export default function FurnitureLayer() {
  const furniture = useFurnitureStore((s) => s.furniture);
  return (
    <>
      {furniture.map((f) => (
        <FurnitureObject key={f.id} furniture={f} />
      ))}
    </>
  );
}
