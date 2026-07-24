export type FurnitureCategory =
  | "sofa"
  | "tv"
  | "dining"
  | "bed"
  | "storage"
  | "light"
  | "plant";

export interface FurnitureSize {
  width: number; // m
  depth: number; // m
  height: number; // m
}

/**
 * 家具マスタデータ（カタログ）。
 * 実在の商品を登録できるよう、商品名・メーカー・価格・画像・商品URL・
 * 将来のGLBモデルURLを保持できる構造にしている。
 */
export interface FurnitureCatalogItem {
  id: string;
  name: string;
  category: FurnitureCategory;
  brand: string;
  price: number;
  size: FurnitureSize;
  color: string;
  imageUrl: string;
  productUrl: string;
  /** 将来のGLBモデル対応用。未設定の場合は色付きボックスで表示される */
  modelUrl: string | null;
}

/** 部屋に配置された家具インスタンス */
export interface PlacedFurniture {
  id: string;
  catalogId: string;
  name: string;
  color: string;
  size: FurnitureSize;
  position: { x: number; z: number };
  rotationY: number; // ラジアン
  scale: number; // サイズ倍率
  elevation: number; // 床からの設置高さ (m)
}
