import { create } from "zustand";
import type { ProjectFile } from "@/types/project";
import type { TemplateId } from "@/types/room";
import { useRoomStore } from "./useRoomStore";
import { useFurnitureStore } from "./useFurnitureStore";
import { upsertProject } from "@/lib/storage/localStorage";
import { exportProjectAsJSON, importProjectFromFile } from "@/lib/storage/jsonIO";
import { nextId } from "@/lib/idGenerator";
import { TEMPLATES } from "@/lib/constants/templates";

interface ProjectState {
  currentProjectId: string | null;
  projectName: string;
  createdAt: string;

  startNewProject: (templateId: TemplateId) => void;
  loadProject: (project: ProjectFile) => void;
  setProjectName: (name: string) => void;

  buildProjectData: () => ProjectFile;
  saveLocal: () => ProjectFile;
  exportJSON: () => void;
  importJSON: (file: File) => Promise<void>;
}

function defaultProjectName(templateId: TemplateId): string {
  const label = TEMPLATES.find((t) => t.id === templateId)?.label || "部屋";
  return `${label} ${new Date().toLocaleDateString("ja-JP")}`;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  currentProjectId: null,
  projectName: "無題の部屋",
  createdAt: new Date().toISOString(),

  startNewProject: (templateId) => {
    useRoomStore.getState().newFromTemplate(templateId);
    useFurnitureStore.getState().clearAll();
    set({ currentProjectId: null, projectName: defaultProjectName(templateId), createdAt: new Date().toISOString() });
  },

  loadProject: (project) => {
    useRoomStore.getState().loadLayout({
      templateId: project.templateId,
      rooms: project.room.rooms,
      walls: project.room.walls,
      ceilingHeight: project.room.ceilingHeight,
    });
    useFurnitureStore.getState().loadFurniture(project.furniture);
    set({ currentProjectId: project.id, projectName: project.name, createdAt: project.createdAt });
  },

  setProjectName: (name) => set({ projectName: name }),

  buildProjectData: () => {
    const { currentProjectId, projectName, createdAt } = get();
    const room = useRoomStore.getState();
    const furniture = useFurnitureStore.getState().furniture;
    return {
      id: currentProjectId || nextId("project"),
      name: projectName || "無題の部屋",
      createdAt,
      updatedAt: new Date().toISOString(),
      templateId: room.templateId,
      room: { rooms: room.rooms, walls: room.walls, ceilingHeight: room.ceilingHeight },
      furniture,
    };
  },

  saveLocal: () => {
    const project = get().buildProjectData();
    upsertProject(project);
    set({ currentProjectId: project.id });
    return project;
  },

  exportJSON: () => {
    const project = get().buildProjectData();
    exportProjectAsJSON(project);
  },

  importJSON: async (file) => {
    const project = await importProjectFromFile(file);
    get().loadProject({ ...project, id: project.id || nextId("project") });
    // インポートしたデータは「未保存の新規プロジェクト」として扱う
    set({ currentProjectId: null });
  },
}));
