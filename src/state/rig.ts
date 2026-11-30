/**
 * Mutable, non-React animation targets.
 * GSAP (scroll timeline, intro) writes here; the R3F frame loop reads and damps
 * toward these values every frame. No React re-render is involved.
 */
export const rig = {
  // product transform
  rotX: 0.12,
  rotY: 0,
  rotZ: 0,
  posX: 0,
  posY: 0,
  scale: 1,
  intro: 0, // 0 → 1 on loader exit
  autoSpin: 1, // 1 = permanent hero rotation
  explode: 0, // 0 assembled → 1 fully exploded
  // camera
  camX: 0,
  camY: 0.15,
  camZ: 5.6,
  tgtX: 0,
  tgtY: -0.22,
  tgtZ: 0,
  // lighting
  key: 1, // key light intensity multiplier
  env: 1, // environment intensity
  sweep: -1.4, // moving light position (-1.5 … 1.5)
  sweepIntensity: 0,
  glow: 0.25, // orbit ring light intensity (0 … 1)
  floor: 0.42, // shadow catcher opacity
  // interaction
  focus: '' as string, // highlighted part group key ('' = none)
  dim: 0.16, // brightness of non-focused parts while something is highlighted
}

export const pointer = { x: 0, y: 0 }
/** Drag-to-rotate (custom controls). `yaw` accumulates, `velocity` gives inertia. */
export const drag = { active: false, yaw: 0, pitch: 0, velocity: 0 }

export type Rig = typeof rig
