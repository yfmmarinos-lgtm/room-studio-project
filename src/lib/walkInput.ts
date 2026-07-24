/**
 * Walk Mode の入力状態を保持する、Reactの外側にある軽量な共有オブジェクト。
 * 毎フレームのuseFrame内で読み取るだけの値なので、Reactの再レンダリングを
 * 発生させないよう、あえてZustandではなくプレーンなミュータブルオブジェクトにしている。
 */
export interface WalkInputState {
  keys: Record<string, boolean>;
  joystick: { active: boolean; dx: number; dz: number };
  look: { dragging: boolean; lastX: number; lastY: number };
}

export const walkInput: WalkInputState = {
  keys: {},
  joystick: { active: false, dx: 0, dz: 0 },
  look: { dragging: false, lastX: 0, lastY: 0 },
};

export function resetWalkInput(): void {
  walkInput.keys = {};
  walkInput.joystick = { active: false, dx: 0, dz: 0 };
  walkInput.look = { dragging: false, lastX: 0, lastY: 0 };
}
