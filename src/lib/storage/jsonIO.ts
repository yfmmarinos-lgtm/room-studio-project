import type { ProjectFile } from "@/types/project";

function sanitizeFilename(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, "_");
}

function triggerDownload(href: string, filename: string): void {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/** プロジェクトをJSONファイルとしてダウンロードする */
export function exportProjectAsJSON(project: ProjectFile): void {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${sanitizeFilename(project.name || "room-plan")}.json`);
  URL.revokeObjectURL(url);
}

/** 画像のdata URLをPNGファイルとしてダウンロードする */
export function downloadImageDataUrl(dataUrl: string, filename: string): void {
  triggerDownload(dataUrl, filename);
}

function isValidProjectFile(data: unknown): data is ProjectFile {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  if (!d.room || typeof d.room !== "object") return false;
  const room = d.room as Record<string, unknown>;
  return Array.isArray(room.rooms) && Array.isArray(room.walls);
}

/** JSONファイルを読み込んでProjectFileとして解決する */
export function importProjectFromFile(file: File): Promise<ProjectFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (!isValidProjectFile(data)) {
          reject(new Error("ファイルの形式が正しくありません"));
          return;
        }
        resolve(data);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
