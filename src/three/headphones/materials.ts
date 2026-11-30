import * as THREE from 'three'
import { FINISHES, type FinishId } from './finishes'
import { acousticMesh, brushedRoughness, leatherBump, pcbTexture } from './textures'

/**
 * Material system.
 *
 * Every mesh of the product references exactly one material key. Keeping the
 * keys explicit decouples three concerns from the geometry:
 *   - finishes  → some keys follow the selected finish (metal + trim)
 *   - focus     → a highlighted group stays lit, everything else dims
 *   - GLB swap  → a production model only has to name its meshes after these keys
 */
export const MAT_KEYS = [
  'bandMetal', 'bandCushion', 'slider', 'yoke', 'hinge', 'shell', 'cap', 'ring',
  'cushion', 'mesh', 'cone', 'magnet', 'coil', 'frame', 'pcb', 'chip', 'gold', 'battery', 'mic',
] as const
export type MatKey = (typeof MAT_KEYS)[number]

export type Materials = Record<MatKey, THREE.MeshPhysicalMaterial>

/** Keys whose look comes from the finish's main metal. */
const FINISH_METAL: MatKey[] = ['bandMetal', 'yoke', 'shell', 'cap']
/** Keys whose look comes from the finish's secondary (trim) metal. */
const FINISH_TRIM: MatKey[] = ['slider', 'hinge', 'mic']
/** Brushed parts keep anisotropic highlights; other metals don't. */
const BRUSHED: MatKey[] = ['bandMetal', 'cap']

/** Focus groups: which materials stay lit when a part is highlighted. */
export const FOCUS_GROUPS: Record<string, MatKey[]> = {
  headband: ['bandMetal', 'bandCushion', 'slider'],
  yoke: ['yoke', 'hinge', 'slider'],
  shell: ['shell', 'cap', 'mic'],
  cushion: ['cushion', 'mesh'],
  ring: ['ring', 'cap'],
  driver: ['cone', 'magnet', 'coil', 'frame'],
  pcb: ['pcb', 'chip', 'gold'],
  battery: ['battery'],
}

/**
 * Animation state stored on each material's `userData`.
 * `base` is the colour currently shown (before focus dimming); it eases toward
 * `target` whenever the finish changes. The optional targets do the same for
 * the scalar PBR parameters.
 */
interface MatState {
  base: THREE.Color
  target: THREE.Color
  env: number
  focus: number
  roughness?: number
  metalness?: number
  clearcoat?: number
  anisotropy?: number
  accent?: THREE.Color // emissive target, only used by the orbit ring
}

const state = (m: THREE.Material) => m.userData as MatState

function create(params: THREE.MeshPhysicalMaterialParameters & { env?: number }) {
  const { env = 1, ...rest } = params
  const m = new THREE.MeshPhysicalMaterial(rest)
  m.envMapIntensity = env
  m.userData = { base: m.color.clone(), target: m.color.clone(), env, focus: 1 } satisfies MatState
  return m
}

export function createMaterials(): Materials {
  const brushed = brushedRoughness()
  const bump = leatherBump()
  const grille = acousticMesh()
  const pcb = pcbTexture()

  const leather = { roughness: 0.75, bumpMap: bump, sheen: 1, sheenRoughness: 0.55 }

  return {
    // finish-driven metals (initial values are overwritten by applyFinishImmediate)
    bandMetal: create({ metalness: 1, roughnessMap: brushed, anisotropyRotation: Math.PI / 2 }),
    yoke: create({ metalness: 1 }),
    shell: create({ metalness: 1, side: THREE.DoubleSide }),
    cap: create({ metalness: 1, roughnessMap: brushed }),
    slider: create({ metalness: 1 }),
    hinge: create({ metalness: 1 }),
    mic: create({ metalness: 1 }),

    // signature light — unlit look, bright emissive, excluded from tone mapping
    ring: create({ color: '#111111', emissive: '#ffb68a', emissiveIntensity: 2, roughness: 0.2, toneMapped: false }),

    // comfort
    bandCushion: create({ ...leather, color: '#141415', bumpScale: 0.6, sheenColor: '#3b3b3f', env: 0.6 }),
    cushion: create({ ...leather, color: '#121213', bumpScale: 0.8, sheenColor: '#45454b', env: 0.7 }),
    mesh: create({ map: grille, roughness: 0.9, env: 0.3, side: THREE.DoubleSide }),

    // driver
    cone: create({ color: '#1c1c1f', roughness: 0.35, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15, iridescence: 0.35, iridescenceIOR: 1.4 }),
    magnet: create({ color: '#d9dadc', metalness: 1, roughness: 0.12 }),
    coil: create({ color: '#c57a46', metalness: 1, roughness: 0.28 }),
    frame: create({ color: '#2b2b2e', metalness: 0.9, roughness: 0.4 }),

    // electronics
    pcb: create({ map: pcb, roughness: 0.45, clearcoat: 0.6, env: 0.6 }),
    chip: create({ color: '#0b0b0c', roughness: 0.3, metalness: 0.3, clearcoat: 1 }),
    gold: create({ color: '#d6ad62', metalness: 1, roughness: 0.22 }),
    battery: create({ color: '#2d3136', metalness: 0.75, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
  }
}

/** Sets the targets of every finish-driven material. Values are reached by updateMaterials(). */
export function setFinishTargets(m: Materials, id: FinishId) {
  const f = FINISHES[id]
  for (const k of FINISH_METAL) {
    Object.assign(state(m[k]), {
      roughness: f.metal.roughness,
      metalness: f.metal.metalness,
      clearcoat: f.metal.clearcoat,
      anisotropy: BRUSHED.includes(k) ? f.metal.anisotropy : 0,
    })
    state(m[k]).target.set(f.metal.color)
    m[k].clearcoatRoughness = f.metal.clearcoatRoughness
  }
  for (const k of FINISH_TRIM) {
    Object.assign(state(m[k]), { roughness: f.trim.roughness, metalness: f.trim.metalness })
    state(m[k]).target.set(f.trim.color)
  }
  state(m.ring).accent = new THREE.Color(f.accent)
}

/** Jumps straight to a finish, without transition (used at start-up). */
export function applyFinishImmediate(m: Materials, id: FinishId) {
  setFinishTargets(m, id)
  for (const k of MAT_KEYS) {
    const s = state(m[k])
    s.base.copy(s.target)
    if (s.roughness !== undefined) m[k].roughness = s.roughness
    if (s.metalness !== undefined) m[k].metalness = s.metalness
    if (s.clearcoat !== undefined) m[k].clearcoat = s.clearcoat
    if (s.anisotropy !== undefined) m[k].anisotropy = s.anisotropy
  }
  if (state(m.ring).accent) m.ring.emissive.copy(state(m.ring).accent!)
}

const { damp } = THREE.MathUtils

/**
 * Per-frame update: eases finish changes (~0.6 s) and focus dimming.
 * About twenty materials with a handful of lerps each — negligible cost.
 *
 * @param focus  key of FOCUS_GROUPS to highlight, '' for none
 * @param glow   orbit ring intensity, 0 … 1
 * @param dim    brightness kept by non-focused parts, 0 … 1
 */
export function updateMaterials(m: Materials, focus: string, dt: number, glow: number, dim: number) {
  const group = focus ? FOCUS_GROUPS[focus] : null
  const t = 1 - Math.exp(-6 * dt) // frame-rate independent lerp factor

  for (const k of MAT_KEYS) {
    const mat = m[k]
    const s = state(mat)

    s.base.lerp(s.target, t)
    if (s.roughness !== undefined) mat.roughness = damp(mat.roughness, s.roughness, 6, dt)
    if (s.metalness !== undefined) mat.metalness = damp(mat.metalness, s.metalness, 6, dt)
    if (s.clearcoat !== undefined) mat.clearcoat = damp(mat.clearcoat, s.clearcoat, 6, dt)
    if (s.anisotropy !== undefined) mat.anisotropy = damp(mat.anisotropy, s.anisotropy, 6, dt)

    s.focus = damp(s.focus, !group || group.includes(k) ? 1 : dim, 5, dt)
    mat.color.copy(s.base).multiplyScalar(s.focus)
    mat.envMapIntensity = s.env * (0.15 + 0.85 * s.focus)
  }

  const ring = state(m.ring)
  if (ring.accent) m.ring.emissive.lerp(ring.accent, t)
  m.ring.emissiveIntensity = (0.9 + glow * 2.0) * (0.35 + 0.65 * ring.focus)
}

export function disposeMaterials(m: Materials) {
  const textures = new Set<THREE.Texture>()
  for (const k of MAT_KEYS) {
    const mat = m[k]
    ;[mat.map, mat.roughnessMap, mat.bumpMap].forEach((tex) => tex && textures.add(tex))
    mat.dispose()
  }
  textures.forEach((tex) => tex.dispose())
}
