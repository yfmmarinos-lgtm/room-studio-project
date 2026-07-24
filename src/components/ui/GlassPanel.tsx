import { ReactNode } from "react";

export default function GlassPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`backdrop-blur-xl rounded-2xl border border-black/[0.08] bg-white/70 ${className}`}
    >
      {children}
    </div>
  );
}
