"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Home,
  Undo2,
  Redo2,
  Save,
  Camera,
  X,
  PanelLeft,
  PanelRight,
  Download,
  Upload,
} from "lucide-react";
import ToolbarIcon from "@/components/ui/ToolbarIcon";
import { useUIStore } from "@/stores/useUIStore";
import type { EditorMode } from "@/stores/useUIStore";
import { useProjectStore } from "@/stores/useProjectStore";

interface ToolbarProps {
  isMobile: boolean;
  onOpenLeftPanel: () => void;
  onOpenRightPanel: () => void;
}

const MODE_TABS: { key: EditorMode; label: string }[] = [
  { key: "2d", label: "2D" },
  { key: "3d", label: "3D" },
  { key: "walk", label: "Walk" },
];

export default function Toolbar({ isMobile, onOpenLeftPanel, onOpenRightPanel }: ToolbarProps) {
  const router = useRouter();
  const mode = useUIStore((s) => s.mode);
  const setMode = useUIStore((s) => s.setMode);
  const showToast = useUIStore((s) => s.showToast);

  const projectName = useProjectStore((s) => s.projectName);
  const setProjectName = useProjectStore((s) => s.setProjectName);
  const saveLocal = useProjectStore((s) => s.saveLocal);
  const exportJSON = useProjectStore((s) => s.exportJSON);
  const importJSON = useProjectStore((s) => s.importJSON);

  const [showSaveMenu, setShowSaveMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveLocal = () => {
    saveLocal();
    showToast("保存しました");
  };

  const handleExport = () => {
    exportJSON();
    showToast("JSONを書き出しました");
  };

  const handleImportChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importJSON(file);
      showToast("読み込みました");
    } catch (err) {
      console.error(err);
      showToast("読み込みに失敗しました");
    } finally {
      e.target.value = "";
    }
  };

  const handleScreenshot = () => {
    const safeName = (projectName || "room").replace(/[\\/:*?"<>|]/g, "_");

    if (mode === "2d") {
      const svgEl = document.getElementById("floorplan-svg") as SVGSVGElement | null;
      if (!svgEl) return;
      const serializer = new XMLSerializer();
      let source = serializer.serializeToString(svgEl);
      if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(source)) {
        source = source.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      const svgBlob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        const vb = svgEl.viewBox?.baseVal;
        const w = vb?.width || svgEl.clientWidth || 760;
        const h = vb?.height || svgEl.clientHeight || 520;
        const scale = 2;
        const canvas = document.createElement("canvas");
        canvas.width = w * scale;
        canvas.height = h * scale;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.fillStyle = "#F5F5F7";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = `${safeName}-floorplan.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast("間取り図を画像として保存しました");
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        showToast("画像の書き出しに失敗しました");
      };
      img.src = url;
    } else {
      const mountEl = document.getElementById("room3d-mount");
      const canvas = mountEl?.querySelector("canvas");
      if (!canvas) {
        showToast("画像の書き出しに失敗しました");
        return;
      }
      const a = document.createElement("a");
      a.href = (canvas as HTMLCanvasElement).toDataURL("image/png");
      a.download = `${safeName}-${mode}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("スクリーンショットを保存しました");
    }
  };

  return (
    <>
      <div className="flex items-center justify-between px-3 py-2 border-b border-black/[0.08] bg-white/70 backdrop-blur-xl">
        <div className="flex items-center gap-1">
          <button onClick={() => router.push("/")} className="p-2 rounded-lg hover:bg-black/[0.04]">
            <Home size={17} className="text-[#1D1D1F]" />
          </button>
          {isMobile && <ToolbarIcon icon={PanelLeft} label="家具パネル" onClick={onOpenLeftPanel} />}
        </div>

        <span className="text-sm font-medium hidden sm:block truncate max-w-[140px] text-[#1D1D1F]">{projectName}</span>

        <div className="flex items-center gap-1 rounded-xl p-1 bg-bgSoft">
          {MODE_TABS.map((m) => (
            <button
              key={m.key}
              onClick={() => setMode(m.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                mode === m.key ? "bg-white text-[#1D1D1F] shadow-sm" : "text-textMuted"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-0.5">
          <ToolbarIcon icon={Undo2} label="元に戻す" disabled />
          <ToolbarIcon icon={Redo2} label="やり直す" disabled />
          <ToolbarIcon icon={Save} label="保存" onClick={() => setShowSaveMenu((v) => !v)} />
          <ToolbarIcon icon={Camera} label="スクリーンショット" onClick={handleScreenshot} />
          {isMobile && <ToolbarIcon icon={PanelRight} label="設定パネル" onClick={onOpenRightPanel} />}
        </div>
      </div>

      {showSaveMenu && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-black/[0.08] bg-white flex-wrap">
          <input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="部屋の名前"
            className="flex-1 min-w-[120px] px-2.5 py-1.5 rounded-lg border border-black/[0.08] text-xs outline-none text-[#1D1D1F]"
          />
          <button onClick={handleSaveLocal} className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-accent">
            保存
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-black/[0.08] text-[#1D1D1F]"
          >
            <Download size={13} /> JSON書き出し
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-black/[0.08] text-[#1D1D1F]"
          >
            <Upload size={13} /> JSON読み込み
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImportChange} className="hidden" />
          <button onClick={() => setShowSaveMenu(false)} className="p-1.5 rounded-lg ml-auto">
            <X size={14} className="text-textMuted" />
          </button>
        </div>
      )}
    </>
  );
}
