import type { Point2D, Wall } from "@/types/room";

export interface SegmentDistance {
  dist: number;
  /** 線分上の最近接点の位置 (0〜1) */
  t: number;
}

/** 点pと線分ab(a,bはPoint2D)の最短距離、および線分上の相対位置tを求める */
export function distToSegment(p: Point2D, a: Point2D, b: Point2D): SegmentDistance {
  const l2 = (b.x - a.x) ** 2 + (b.z - a.z) ** 2;
  if (l2 === 0) return { dist: Math.hypot(p.x - a.x, p.z - a.z), t: 0 };
  let t = ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / l2;
  t = Math.max(0, Math.min(1, t));
  const proj = { x: a.x + t * (b.x - a.x), z: a.z + t * (b.z - a.z) };
  return { dist: Math.hypot(p.x - proj.x, p.z - proj.z), t };
}

export interface WallSnapResult {
  x: number;
  z: number;
  rotationY: number;
}

/**
 * 家具の位置が壁に近い場合、壁に沿ってスナップする位置・向きを計算する。
 * 見つからない場合はnullを返す。
 */
export function nearestWallSnap(walls: Wall[], point: Point2D, furnitureDepth: number): WallSnapResult | null {
  const threshold = 0.4;
  let best: (SegmentDistance & { wall: Wall }) | null = null;

  walls.forEach((w) => {
    const r = distToSegment(point, w.start, w.end);
    if (r.dist < threshold && (!best || r.dist < best.dist)) {
      best = { ...r, wall: w };
    }
  });

  if (!best) return null;
  const { wall, t } = best;
  const dirX = wall.end.x - wall.start.x;
  const dirZ = wall.end.z - wall.start.z;
  const len = Math.hypot(dirX, dirZ);
  if (len < 0.01) return null;

  const ux = dirX / len;
  const uz = dirZ / len;
  const n1 = { x: -uz, z: ux };
  const n2 = { x: uz, z: -ux };
  const projX = wall.start.x + ux * t * len;
  const projZ = wall.start.z + uz * t * len;
  const toPoint = { x: point.x - projX, z: point.z - projZ };
  const n = toPoint.x * n1.x + toPoint.z * n1.z > toPoint.x * n2.x + toPoint.z * n2.z ? n1 : n2;
  const offset = furnitureDepth / 2 + 0.03;
  const wallAngle = Math.atan2(dirZ, dirX);

  return { x: projX + n.x * offset, z: projZ + n.z * offset, rotationY: -wallAngle };
}

/**
 * Walk Mode用の簡易衝突解決。プレイヤーを半径radiusの円として扱い、
 * 壁にめり込んでいる場合は法線方向に押し戻す。
 */
export function resolveWalkCollision(pos: Point2D, walls: Wall[], radius = 0.3): Point2D {
  const next = { ...pos };
  walls.forEach((w) => {
    const r = distToSegment(next, w.start, w.end);
    const minDist = radius + w.thickness / 2;
    if (r.dist < minDist) {
      const dirX = w.end.x - w.start.x;
      const dirZ = w.end.z - w.start.z;
      const len = Math.hypot(dirX, dirZ) || 1;
      const ux = dirX / len;
      const uz = dirZ / len;
      const projX = w.start.x + ux * r.t * len;
      const projZ = w.start.z + uz * r.t * len;
      let nx = next.x - projX;
      let nz = next.z - projZ;
      const nlen = Math.hypot(nx, nz) || 0.0001;
      nx /= nlen;
      nz /= nlen;
      const push = minDist - r.dist;
      next.x += nx * push;
      next.z += nz * push;
    }
  });
  return next;
}

/** 点(x,z)がRoomRectの範囲内にあるか判定するための軽量ヘルパー */
export function pointInRect(point: Point2D, rect: { x: number; z: number; width: number; depth: number }): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.z >= rect.z &&
    point.z <= rect.z + rect.depth
  );
}

/** 家具のローカル座標系でのヒットテスト（回転を考慮） */
export function pointInFurnitureFootprint(
  point: Point2D,
  furniturePos: Point2D,
  rotationY: number,
  halfWidth: number,
  halfDepth: number
): boolean {
  const dx = point.x - furniturePos.x;
  const dz = point.z - furniturePos.z;
  const cos = Math.cos(rotationY);
  const sin = Math.sin(rotationY);
  const localX = dx * cos - dz * sin;
  const localZ = dx * sin + dz * cos;
  return Math.abs(localX) <= halfWidth && Math.abs(localZ) <= halfDepth;
}
