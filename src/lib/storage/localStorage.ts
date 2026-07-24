import type { ProjectFile } from "@/types/project";

const STORAGE_KEY = "roomStudioProjects";

export function loadProjects(): ProjectFile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProjectFile[]) : [];
  } catch (e) {
    console.error("Failed to load projects from localStorage", e);
    return [];
  }
}

function persistProjects(projects: ProjectFile[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (e) {
    // 容量超過などのエラーは致命的ではないため握りつぶす（呼び出し側でトースト表示を検討）
    console.error("Failed to persist projects to localStorage", e);
  }
}

export function upsertProject(project: ProjectFile): ProjectFile[] {
  const all = loadProjects();
  const idx = all.findIndex((p) => p.id === project.id);
  if (idx >= 0) {
    all[idx] = project;
  } else {
    all.push(project);
  }
  persistProjects(all);
  return all;
}

export function deleteProject(id: string): ProjectFile[] {
  const all = loadProjects().filter((p) => p.id !== id);
  persistProjects(all);
  return all;
}
