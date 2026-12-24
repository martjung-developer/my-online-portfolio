export type PhoneMotionState = {
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  screenIndex: number;
  invalidate: (() => void) | null;
};

export const phoneMotion: PhoneMotionState = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  opacity: 0,
  rotationX: 0,
  rotationY: 0,
  rotationZ: 0,
  screenIndex: -1,
  invalidate: null,
};
