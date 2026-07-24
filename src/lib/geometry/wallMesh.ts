import type { Wall } from "@/types/room";

export interface WallBoxSegment {
  key: string;
  /** ワールド座標での中心位置 [x, y, z] */
  position: [number, number, number];
  /** ボックスのサイズ [幅(壁沿い), 高さ, 厚み] */
  size: [number, number, number];
  /** Y軸回転 (ラジアン) */
  rotationY: number;
}

interface HoleSegment {
  x0: number;
  x1: number;
  hole: { bottomY: number; topY: number } | null;
}

/**
 * 1本の壁データから、ドア/窓の開口を考慮した
 * 描画用のボックスセグメント群を計算する。
 * 開口部は「床からのドア(0〜2.1m)」「腰高の窓(0.9〜2.1m)」として
 * 上下のボックスに分割することで穴を表現する。
 */
export function computeWallSegments(wall: Wall): WallBoxSegment[] {
  const dx = wall.end.x - wall.start.x;
  const dz = wall.end.z - wall.start.z;
  const length = Math.hypot(dx, dz);
  if (length < 0.01) return [];

  const angle = Math.atan2(dz, dx);
  const thickness = wall.thickness || 0.12;
  const height = wall.height || 2.4;

  let segments: HoleSegment[] = [{ x0: 0, x1: length, hole: null }];
  const sortedOpenings = [...wall.openings].sort((a, b) => a.position - b.position);

  sortedOpenings.forEach((o) => {
    const center = o.position * length;
    const halfW = Math.min(o.width, length) / 2;
    const holeX0 = Math.max(0, center - halfW);
    const holeX1 = Math.min(length, center + halfW);
    const bottomY = o.type === "door" ? 0 : 0.9;
    const topY = Math.min(2.1, height);

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      if (seg.hole || holeX0 < seg.x0 || holeX1 > seg.x1) continue;
      const newSegs: HoleSegment[] = [];
      if (holeX0 > seg.x0) newSegs.push({ x0: seg.x0, x1: holeX0, hole: null });
      newSegs.push({ x0: holeX0, x1: holeX1, hole: { bottomY, topY } });
      if (holeX1 < seg.x1) newSegs.push({ x0: holeX1, x1: seg.x1, hole: null });
      segments.splice(i, 1, ...newSegs);
      break;
    }
  });

  const dirX = dx / length;
  const dirZ = dz / length;
  const boxes: WallBoxSegment[] = [];

  segments.forEach((seg, idx) => {
    const segLen = seg.x1 - seg.x0;
    if (segLen < 0.02) return;
    const midOffset = (seg.x0 + seg.x1) / 2;
    const cx = wall.start.x + dirX * midOffset;
    const cz = wall.start.z + dirZ * midOffset;

    if (!seg.hole) {
      boxes.push({
        key: `${wall.id}-${idx}-full`,
        position: [cx, height / 2, cz],
        size: [segLen, height, thickness],
        rotationY: -angle,
      });
    } else {
      const { bottomY, topY } = seg.hole;
      if (bottomY > 0.02) {
        boxes.push({
          key: `${wall.id}-${idx}-bottom`,
          position: [cx, bottomY / 2, cz],
          size: [segLen, bottomY, thickness],
          rotationY: -angle,
        });
      }
      if (topY < height - 0.02) {
        const topHeight = height - topY;
        boxes.push({
          key: `${wall.id}-${idx}-top`,
          position: [cx, topY + topHeight / 2, cz],
          size: [segLen, topHeight, thickness],
          rotationY: -angle,
        });
      }
    }
  });

  return boxes;
}
