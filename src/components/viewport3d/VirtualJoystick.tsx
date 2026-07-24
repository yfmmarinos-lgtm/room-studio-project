"use client";

import { useRef, useState } from "react";
import { walkInput } from "@/lib/walkInput";

const RADIUS = 40;

export default function VirtualJoystick() {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const dragInfo = useRef({ active: false, centerX: 0, centerY: 0 });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragInfo.current = { active: true, centerX: rect.left + rect.width / 2, centerY: rect.top + rect.height / 2 };
    baseRef.current?.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragInfo.current.active) return;
    let dx = e.clientX - dragInfo.current.centerX;
    let dy = e.clientY - dragInfo.current.centerY;
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    setKnob({ x: dx, y: dy });
    walkInput.joystick = { active: true, dx: dx / RADIUS, dz: -dy / RADIUS };
  };

  const onPointerUp = () => {
    dragInfo.current.active = false;
    setKnob({ x: 0, y: 0 });
    walkInput.joystick = { active: false, dx: 0, dz: 0 };
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="absolute bottom-5 left-5 rounded-full touch-none"
      style={{ width: 88, height: 88, background: "rgba(255,255,255,0.35)", border: "1px solid rgba(255,255,255,0.6)", backdropFilter: "blur(6px)" }}
    >
      <div
        className="absolute rounded-full"
        style={{
          width: 40,
          height: 40,
          left: "50%",
          top: "50%",
          transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))`,
          background: "rgba(255,255,255,0.85)",
          boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
        }}
      />
    </div>
  );
}
