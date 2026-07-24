"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Home, FolderOpen, Plus } from "lucide-react";
import GlassPanel from "@/components/ui/GlassPanel";
import HomePreviewCanvas from "./HomePreviewCanvas";
import TemplateModal from "./TemplateModal";
import { loadProjects } from "@/lib/storage/localStorage";
import type { ProjectFile } from "@/types/project";
import type { TemplateId } from "@/types/room";
import { useProjectStore } from "@/stores/useProjectStore";

export default function HomeScreen() {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectFile[]>([]);
  const [showModal, setShowModal] = useState(false);
  const startNewProject = useProjectStore((s) => s.startNewProject);
  const loadProject = useProjectStore((s) => s.loadProject);

  useEffect(() => {
    setProjects(loadProjects());
  }, []);

  const sorted = [...projects].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const handleSelectTemplate = (templateId: TemplateId) => {
    setShowModal(false);
    startNewProject(templateId);
    router.push("/editor");
  };

  const handleOpenProject = (project: ProjectFile) => {
    loadProject(project);
    router.push("/editor");
  };

  const handleOpenMostRecent = () => {
    if (sorted.length > 0) handleOpenProject(sorted[0]);
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("ja-JP");
    } catch {
      return "";
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-6 bg-white">
      <div className="w-full max-w-3xl flex flex-col items-center text-center gap-8">
        <div className="w-48 h-36 rounded-3xl overflow-hidden shadow-sm bg-bgSoft">
          <HomePreviewCanvas />
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">Room Studio</h1>
          <p className="text-sm text-textMuted">自分だけの部屋を、思うままにデザインする。</p>
        </div>

        <div className="flex gap-4 w-full max-w-md">
          <button
            onClick={() => setShowModal(true)}
            className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-3.5 text-white font-medium transition-transform active:scale-[0.98] bg-accent"
          >
            <Plus size={18} /> 新しい部屋を作る
          </button>
          <button
            onClick={handleOpenMostRecent}
            disabled={sorted.length === 0}
            className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-3.5 font-medium border border-black/[0.08] text-[#1D1D1F] transition-transform active:scale-[0.98] disabled:opacity-40"
          >
            <FolderOpen size={18} /> 保存した部屋を開く
          </button>
        </div>

        {sorted.length > 0 ? (
          <GlassPanel className="w-full max-w-md p-2 text-left">
            {sorted.map((project) => (
              <button
                key={project.id}
                onClick={() => handleOpenProject(project)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-black/[0.03] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-bgSoft">
                    <Home size={16} className="text-textMuted" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[#1D1D1F]">{project.name}</div>
                    <div className="text-xs text-textMuted">更新日 {formatDate(project.updatedAt)}</div>
                  </div>
                </div>
              </button>
            ))}
          </GlassPanel>
        ) : (
          <div className="text-xs text-textMuted">
            まだ保存された部屋がありません。「新しい部屋を作る」から始めてみましょう。
          </div>
        )}
      </div>

      {showModal && <TemplateModal onClose={() => setShowModal(false)} onSelect={handleSelectTemplate} />}
    </div>
  );
}
