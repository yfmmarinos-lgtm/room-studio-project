"use client";

import { X, LayoutGrid } from "lucide-react";
import { TEMPLATES } from "@/lib/constants/templates";
import type { TemplateId } from "@/types/room";

interface TemplateModalProps {
  onClose: () => void;
  onSelect: (templateId: TemplateId) => void;
}

export default function TemplateModal({ onClose, onSelect }: TemplateModalProps) {
  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/35"
      onClick={onClose}
    >
      <div className="w-full max-w-lg rounded-3xl p-6 bg-white" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-[#1D1D1F]">間取りを選ぶ</h2>
          <button onClick={onClose} className="p-1.5 rounded-full bg-bgSoft">
            <X size={15} className="text-textMuted" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => onSelect(t.id)}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-black/[0.08] bg-bgSoft transition-transform active:scale-[0.97]"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white">
                <LayoutGrid size={20} className="text-accent" />
              </div>
              <div className="text-sm font-medium text-[#1D1D1F]">{t.label}</div>
              <div className="text-[11px] text-center text-textMuted">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
