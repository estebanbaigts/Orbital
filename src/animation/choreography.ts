import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { rig } from '../state/rig'
import { useStore } from '../state/store'
import { SCROLL_VH, SECTIONS, SECTION_LIST, type SectionId } from '../config/sections'

gsap.registerPlugin(ScrollTrigger)

const TAU = Math.PI * 2
const S = SECTIONS

/** Step windows (timeline time, vh). Exported so section UIs stay in sync. */
export const DESIGN_STEPS = { start: S.design.start + 15, size: 70, count: 4 }
export const DESIGN_FOCUS = ['headband', 'shell', 'cushion', 'ring']
export const ENG = {
  explodeIn: [S.engineering.start + 20, S.engineering.start + 95] as const,
  steps: { start: S.engineering.start + 95, size: 34, count: 5 },
  explodeOut: [S.engineering.start + 270, S.engineering.start + 315] as const,
}
export const ENG_FOCUS = ['driver', 'pcb', 'battery', 'cushion', 'shell']
export const EXP_STEPS = { start: S.experience.start + 10, size: 84, count: 3 }

type Vars = Partial<typeof rig>

/**
 * Builds the master timeline. Its duration equals the scrollable height in vh,
 * so a tween placed at `t` plays exactly when scrollY reaches t·vh.
 */
export function createChoreography(root: HTMLElement) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } })
  const span = (vars: Vars, from: number, to: number, ease?: string) =>
    tl.to(rig, { ...vars, duration: to - from, ...(ease ? { ease } : {}) }, from)

  // ── HERO → DESIGN ─────────────────────────────────────────────
  span({ autoSpin: 0 }, 8, 70, 'power1.inOut')
  const d = DESIGN_STEPS
  const dc = (i: number) => d.start + d.size * (i + 0.5) // step centre
  span({ posX: 0.8, posY: -0.05, rotY: 0.35, rotX: 0.42, camX: 0, camY: 1.5, camZ: 4.5, tgtX: 0.2, tgtY: 0.4, glow: 0.2 }, 10, dc(0) - 10)

  // ── DESIGN: 360° turn, camera follows highlighted parts ───────
  span({ rotY: 1.25, rotX: 0.1, camX: 0.3, camY: 0.1, camZ: 4.0, tgtX: 0.2, tgtY: -0.3 }, dc(0), dc(1) - 8)
  span({ rotY: 4.0, rotX: 0.18, camX: -0.6, camY: 0.35, camZ: 4.2, tgtX: 0.3, tgtY: -0.2 }, dc(1), dc(2) - 8)
  span({ rotY: TAU + 1.3, rotX: 0.04, posX: 0.7, camX: 0.1, camY: 0.0, camZ: 3.3, tgtX: 0.12, tgtY: -0.38, glow: 1 }, dc(2), dc(3) - 6)

  // ── ENGINEERING: explode, inspect, rebuild ────────────────────
  span({ posX: -1.0, posY: 0, rotY: TAU + 0.95, rotX: 0.3, camX: 0, camY: 1.4, camZ: 7.2, tgtX: -0.2, tgtY: -0.3, glow: 0.3, dim: 0.42 }, S.design.stickyEnd - 5, S.engineering.start + 10)
  span({ explode: 1 }, ENG.explodeIn[0], ENG.explodeIn[1], 'power3.inOut')
  span({ rotY: TAU + 1.2, camZ: 6.8, camY: 1.2 }, ENG.explodeIn[1], ENG.explodeOut[0], 'none')
  span({ explode: 0 }, ENG.explodeOut[0], ENG.explodeOut[1], 'power3.inOut')
  span({ camZ: 5.8, camY: 0.6, posX: -0.8 }, ENG.explodeOut[0], ENG.explodeOut[1])

  // ── MATERIALS: centred, slow inspection turn ──────────────────
  span({ posX: 0, posY: 0.12, rotX: 0.15, rotY: TAU + 0.35, camX: 0, camY: 0.25, camZ: 5.4, tgtX: 0, tgtY: 0.05, glow: 0.45, dim: 0.16 }, S.engineering.stickyEnd, S.materials.start)
  span({ rotY: TAU + 1.25 }, S.materials.start, S.materials.stickyEnd + 40, 'none')

  // ── EXPERIENCE: cinematic passes ──────────────────────────────
  const e = EXP_STEPS
  span({ posY: 0, rotY: TAU + 1.4, rotX: 0.05, camX: 0.55, camY: -0.3, camZ: 2.7, tgtX: -1.0, tgtY: -0.62, tgtZ: 1.0, key: 0.3, env: 0.3, floor: 0.12, glow: 1, sweepIntensity: 1 }, S.materials.stickyEnd + 20, e.start + 10)
  span({ sweep: 1.5 }, e.start, e.start + e.size, 'none')
  span({ rotY: TAU + 2.3, rotX: -0.06, rotZ: 0.12, camX: 2.3, camY: -1.05, camZ: 4.2, tgtX: 0, tgtY: -0.05, tgtZ: 0, key: 0.55, env: 0.45 }, e.start + e.size - 10, e.start + e.size + 15)
  span({ sweep: -1.5 }, e.start + e.size, e.start + e.size * 2, 'none')
  span({ rotY: TAU + 3.2, rotZ: 0, rotX: 0.1, camX: -0.5, camY: 3.3, camZ: 3.6, tgtY: -0.15, key: 0.4 }, e.start + e.size * 2 - 10, e.start + e.size * 2 + 15)
  span({ sweep: 1.5 }, e.start + e.size * 2, S.experience.stickyEnd, 'none')

  // ── FINAL: return to the opening pose ─────────────────────────
  span({ rotY: 2 * TAU, rotX: 0.12, rotZ: 0, posX: 0, posY: 0, camX: 0, camY: 0.15, camZ: 6.6, tgtX: 0, tgtY: 0.42, tgtZ: 0, key: 1, env: 1, floor: 0.42, glow: 0.6, sweepIntensity: 0 }, S.experience.stickyEnd, S.final.start - 2)
  span({ autoSpin: 1 }, S.final.start - 30, S.final.start, 'power1.in')
  // pad to exact scroll length
  tl.set({}, {}, SCROLL_VH)

  const derive = (t: number) => {
    let section: SectionId = 'hero'
    for (const s of SECTION_LIST) if (t >= SECTIONS[s.id].start - 50) section = s.id
    const step = (start: number, size: number, count: number, end: number) =>
      t < start || t > end ? -1 : Math.min(count - 1, Math.floor((t - start) / size))
    const designStep = step(d.start, d.size, d.count, S.design.stickyEnd + 10)
    let engStep = -1
    if (t >= S.engineering.start - 30 && t < S.engineering.stickyEnd + 20) {
      engStep = t < ENG.steps.start ? -1 : t < ENG.explodeOut[0] ? Math.min(4, Math.floor((t - ENG.steps.start) / ENG.steps.size)) : 5
    }
    const expStep = step(e.start - 30, e.size, e.count, S.experience.stickyEnd + 10)
    rig.focus = designStep >= 0 ? DESIGN_FOCUS[designStep] : engStep >= 0 && engStep < 5 ? ENG_FOCUS[engStep] : ''
    useStore.getState().setScrollState({ section, designStep, engStep, expStep })
  }

  const st = ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      const t = self.progress * SCROLL_VH
      tl.time(t)
      derive(t)
    },
  })
  derive(0)

  return () => {
    st.kill()
    tl.kill()
  }
}
