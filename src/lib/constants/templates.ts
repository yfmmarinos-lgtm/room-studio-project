import type { TemplateId } from "@/types/room";
import type { FurnitureCategory } from "@/types/furniture";

export interface TemplateOption {
  id: TemplateId;
  label: string;
  desc: string;
}

export const TEMPLATES: TemplateOption[] = [
  { id: "1R", label: "1R", desc: "ワンルーム" },
  { id: "1K", label: "1K", desc: "1部屋+キッチン" },
  { id: "1LDK", label: "1LDK", desc: "1部屋+LDK" },
  { id: "2LDK", label: "2LDK", desc: "2部屋+LDK" },
  { id: "3LDK", label: "3LDK", desc: "3部屋+LDK" },
  { id: "custom", label: "自由作成", desc: "白紙から作る" },
];

export interface CategoryOption {
  id: FurnitureCategory;
  label: string;
}

export const CATEGORIES: CategoryOption[] = [
  { id: "sofa", label: "ソファ" },
  { id: "tv", label: "テレビ台" },
  { id: "dining", label: "ダイニング" },
  { id: "bed", label: "ベッド" },
  { id: "storage", label: "収納" },
  { id: "light", label: "照明" },
  { id: "plant", label: "観葉植物" },
];

export const ROOM_SPLIT_PRESETS: string[] = ["バスルーム", "洗面所", "トイレ", "収納"];

export const DEFAULT_CEILING_HEIGHT = 2.4;
export const DEFAULT_WALL_THICKNESS = 0.12;

/** 部屋ごとの床色バリエーション（隣接する部屋との境目を分かりやすくする） */
export const FLOOR_PALETTE = ["#D8C4A0", "#DCCBAE", "#E2D6BE", "#CFC0A0", "#D3C7AC"];
