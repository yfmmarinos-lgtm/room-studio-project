import { create } from "zustand";
import type { RoomRect, TemplateId, Wall } from "@/types/room";
import { generateTemplateLayout, rectWalls, splitRoom } from "@/lib/geometry/template";
import type { SplitDirection } from "@/lib/geometry/template";
import { DEFAULT_CEILING_HEIGHT } from "@/lib/constants/templates";

interface RoomState {
  templateId: TemplateId;
  rooms: RoomRect[];
  walls: Wall[];
  ceilingHeight: number;

  newFromTemplate: (templateId: TemplateId) => void;
  loadLayout: (payload: { templateId: TemplateId; rooms: RoomRect[]; walls: Wall[]; ceilingHeight: number }) => void;
  setCeilingHeight: (height: number) => void;

  addWall: (wall: Wall) => void;
  updateWallEndpoint: (wallId: string, endpoint: "start" | "end", point: { x: number; z: number }) => void;
  deleteWall: (wallId: string) => void;
  addOrUpdateOpening: (wallId: string, type: "door" | "window", position: number, width: number) => void;

  updateRoomSize: (roomId: string, field: "width" | "depth", value: number) => void;
  renameRoom: (roomId: string, name: string) => void;
  addRoom: (room: RoomRect) => void;
  splitRoomAction: (roomId: string, direction: SplitDirection, fraction: number, newRoomName: string) => void;
}

export const useRoomStore = create<RoomState>((set, get) => ({
  templateId: "1LDK",
  rooms: [],
  walls: [],
  ceilingHeight: DEFAULT_CEILING_HEIGHT,

  newFromTemplate: (templateId) => {
    const layout = generateTemplateLayout(templateId);
    set({ templateId, rooms: layout.rooms, walls: layout.walls, ceilingHeight: DEFAULT_CEILING_HEIGHT });
  },

  loadLayout: ({ templateId, rooms, walls, ceilingHeight }) => {
    set({ templateId, rooms, walls, ceilingHeight });
  },

  setCeilingHeight: (height) => set({ ceilingHeight: height }),

  addWall: (wall) => set((s) => ({ walls: [...s.walls, wall] })),

  updateWallEndpoint: (wallId, endpoint, point) =>
    set((s) => ({
      walls: s.walls.map((w) => (w.id === wallId ? { ...w, [endpoint]: point } : w)),
    })),

  deleteWall: (wallId) => set((s) => ({ walls: s.walls.filter((w) => w.id !== wallId) })),

  addOrUpdateOpening: (wallId, type, position, width) =>
    set((s) => ({
      walls: s.walls.map((w) =>
        w.id === wallId
          ? {
              ...w,
              openings: [
                ...w.openings.filter((o) => Math.abs(o.position - position) > 0.08),
                { id: `open-${Date.now()}`, type, position, width },
              ],
            }
          : w
      ),
    })),

  updateRoomSize: (roomId, field, value) => {
    const room = get().rooms.find((r) => r.id === roomId);
    if (!room) return;
    const v = Math.max(1, value);
    const updatedRoom: RoomRect = { ...room, [field]: v };
    set((s) => ({
      rooms: s.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
      walls: [...s.walls.filter((w) => w.roomId !== roomId), ...rectWalls(updatedRoom)],
    }));
  },

  renameRoom: (roomId, name) =>
    set((s) => ({ rooms: s.rooms.map((r) => (r.id === roomId ? { ...r, name } : r)) })),

  addRoom: (room) =>
    set((s) => ({ rooms: [...s.rooms, room], walls: [...s.walls, ...rectWalls(room)] })),

  splitRoomAction: (roomId, direction, fraction, newRoomName) => {
    const room = get().rooms.find((r) => r.id === roomId);
    if (!room) return;
    const { roomA, roomB, wallsA, wallsB } = splitRoom(room, direction, fraction, newRoomName);
    set((s) => ({
      rooms: [...s.rooms.filter((r) => r.id !== roomId), roomA, roomB],
      walls: [...s.walls.filter((w) => w.roomId !== roomId), ...wallsA, ...wallsB],
    }));
  },
}));