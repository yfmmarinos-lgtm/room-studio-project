let seq = 1;

/**
 * "prefix-連番" 形式の一意なIDを発行する。
 * 保存済みプロジェクトを読み込んだ場合でも、以後発行されるIDが
 * 既存IDと衝突しないよう、連番はリセットせず増え続ける。
 */
export function nextId(prefix: string): string {
  seq += 1;
  return `${prefix}-${seq}`;
}
