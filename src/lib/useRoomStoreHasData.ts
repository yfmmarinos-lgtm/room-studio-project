"use client";

import { useRoomStore } from "@/stores/useRoomStore";

/**
 * /editor に直接アクセスされた場合など、部屋データがまだ生成されていない
 * ケースを検出するためのフック。ホーム画面を経由せずアクセスされた場合は
 * ホームへ差し戻す。
 */
export function useRoomStoreHasData(): boolean {
  const roomsLength = useRoomStore((s) => s.rooms.length);
  return roomsLength > 0;
}
