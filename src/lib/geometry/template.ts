import { nextId } from "@/lib/idGenerator";
import type { RoomLayout, RoomRect, TemplateId, Wall } from "@/types/room";
import { DEFAULT_CEILING_HEIGHT, DEFAULT_WALL_THICKNESS } from "@/lib/constants/templates";

/**
 * 矩形の部屋から4枚の壁データを生成する。
 * doorSide を指定すると、その辺の中央にドア開口を自動生成する。
 */
export function rectWalls(room: RoomRect, doorSide?: "top" | "right" | "bottom" | "left"): Wall[] {
  const { x, z, width, depth } = room;
  const corners = {
    tl: { x, z },
    tr: { x: x + width, z },
    bl: { x, z: z + depth },
    br: { x: x + width, z: z + depth },
  };
  const edges: { key: "top" | "right" | "bottom" | "left"; a: { x: number; z: number }; b: { x: number; z: number } }[] = [
    { key: "top", a: corners.tl, b: corners.tr },
    { key: "right", a: corners.tr, b: corners.br },
    { key: "bottom", a: corners.br, b: corners.bl },
    { key: "left", a: corners.bl, b: corners.tl },
  ];

  return edges.map((e) => ({
    id: nextId("wall"),
    roomId: room.id,
    start: { ...e.a },
    end: { ...e.b },
    height: DEFAULT_CEILING_HEIGHT,
    thickness: DEFAULT_WALL_THICKNESS,
    openings:
      doorSide === e.key
        ? [{ id: nextId("open"), type: "door" as const, position: 0.5, width: 0.8 }]
        : [],
  }));
}

/** テンプレートIDから初期の部屋・壁データを生成する */
export function generateTemplateLayout(templateId: TemplateId): RoomLayout {
  let rooms: RoomRect[] = [];

  switch (templateId) {
    case "1R":
      rooms = [{ id: nextId("room"), name: "メインルーム", x: 0, z: 0, width: 5, depth: 4 }];
      break;
    case "1K":
      rooms = [
        { id: nextId("room"), name: "メインルーム", x: 2, z: 0, width: 4, depth: 4 },
        { id: nextId("room"), name: "キッチン", x: 0, z: 0, width: 2, depth: 4 },
      ];
      break;
    case "1LDK":
      rooms = [
        { id: nextId("room"), name: "LDK", x: 0, z: 0, width: 5, depth: 4 },
        { id: nextId("room"), name: "寝室", x: 5, z: 0, width: 3, depth: 4 },
      ];
      break;
    case "2LDK":
      rooms = [
        { id: nextId("room"), name: "LDK", x: 0, z: 0, width: 5, depth: 3 },
        { id: nextId("room"), name: "寝室1", x: 0, z: 3, width: 2.5, depth: 3 },
        { id: nextId("room"), name: "寝室2", x: 2.5, z: 3, width: 2.5, depth: 3 },
      ];
      break;
    case "3LDK":
      rooms = [
        { id: nextId("room"), name: "LDK", x: 0, z: 0, width: 6, depth: 3 },
        { id: nextId("room"), name: "寝室1", x: 0, z: 3, width: 2, depth: 3 },
        { id: nextId("room"), name: "寝室2", x: 2, z: 3, width: 2, depth: 3 },
        { id: nextId("room"), name: "寝室3", x: 4, z: 3, width: 2, depth: 3 },
      ];
      break;
    default:
      rooms = [{ id: nextId("room"), name: "部屋", x: 0, z: 0, width: 5, depth: 4 }];
  }

  const walls: Wall[] = [];
  rooms.forEach((room, i) => {
    walls.push(...rectWalls(room, i === 0 ? "left" : undefined));
  });

  return { rooms, walls };
}

export type SplitDirection = "vertical" | "horizontal";

/**
 * 既存の部屋を縦(左右)または横(上下)に分割し、
 * バスルーム・洗面所・収納などの小部屋を簡単に作れるようにする。
 * 部屋は常に軸並行の矩形として扱うため、L字などの自由形状は非対応。
 */
export function splitRoom(
  room: RoomRect,
  direction: SplitDirection,
  fraction: number,
  roomBName: string
): { roomA: RoomRect; roomB: RoomRect; wallsA: Wall[]; wallsB: Wall[] } {
  const frac = Math.min(Math.max(fraction, 0.1), 0.9);
  let roomA: RoomRect;
  let roomB: RoomRect;

  if (direction === "vertical") {
    roomA = { id: nextId("room"), name: room.name, x: room.x, z: room.z, width: room.width * frac, depth: room.depth };
    roomB = {
      id: nextId("room"),
      name: roomBName || "新しい部屋",
      x: room.x + room.width * frac,
      z: room.z,
      width: room.width * (1 - frac),
      depth: room.depth,
    };
  } else {
    roomA = { id: nextId("room"), name: room.name, x: room.x, z: room.z, width: room.width, depth: room.depth * frac };
    roomB = {
      id: nextId("room"),
      name: roomBName || "新しい部屋",
      x: room.x,
      z: room.z + room.depth * frac,
      width: room.width,
      depth: room.depth * (1 - frac),
    };
  }

  const doorSide = direction === "vertical" ? "left" : "top";
  const wallsA = rectWalls(roomA);
  const wallsB = rectWalls(roomB, doorSide);

  return { roomA, roomB, wallsA, wallsB };
}
