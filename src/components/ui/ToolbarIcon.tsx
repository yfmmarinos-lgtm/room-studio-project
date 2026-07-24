import { LucideIcon } from "lucide-react";

interface ToolbarIconProps {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  active?: boolean;
}

export default function ToolbarIcon({ icon: Icon, label, onClick, disabled, active }: ToolbarIconProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      className={`p-2 rounded-lg transition-colors disabled:opacity-30 hover:bg-black/[0.04] ${
        active ? "text-accent bg-accent/10" : "text-[#1D1D1F]"
      }`}
    >
      <Icon size={17} strokeWidth={1.75} />
    </button>
  );
}
