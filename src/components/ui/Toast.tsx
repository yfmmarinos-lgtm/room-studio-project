import { useUIStore } from "@/stores/useUIStore";

export default function Toast() {
  const toast = useUIStore((s) => s.toast);
  if (!toast) return null;

  return (
    <div className="absolute left-1/2 bottom-16 -translate-x-1/2 px-4 py-2 rounded-xl text-xs font-medium z-50 bg-[#1D1D1F]/90 text-white">
      {toast}
    </div>
  );
}
