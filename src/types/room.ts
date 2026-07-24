export interface Point2D {
  x: number;
  z: number;
}

export type OpeningType = "door" | "window";

export interface Opening {
  id: string;
  type: OpeningType;
  /** 壁の始点からの相対位置 (0〜1) */
  position: number;
  /** 開口部の幅 (m) */
  width: number;
}

export interface Wall {
  id: string;
  /** この壁がどの部屋の外周として生成されたか（分割/削除の追跡用。手動追加壁はnull） */
  roomId: string | null;
  start: Point2D;
  end: Point2D;
  /** 壁の高さ (m) */
  height: number;
  /** 壁の厚み (m) */
  thickness: number;
  openings: Opening[];
}

export type TemplateId = "1R" | "1K" | "1LDK" | "2LDK" | "3LDK" | "custom";

export interface RoomRect {
  id: string;
  name: string;
  x: number;
  z: number;
  width: number;
  depth: number;
}

export interface RoomLayout {
  rooms: RoomRect[];
  walls: Wall[];
}
