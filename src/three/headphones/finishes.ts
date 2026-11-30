export type FinishId = 'black' | 'aluminium' | 'titanium'

export interface Finish {
  id: FinishId
  name: string
  short: string
  description: string
  swatch: string
  metal: { color: string; metalness: number; roughness: number; clearcoat: number; clearcoatRoughness: number; anisotropy: number }
  trim: { color: string; metalness: number; roughness: number }
  accent: string // signature orbital ring light
}

export const FINISHES: Record<FinishId, Finish> = {
  black: {
    id: 'black',
    name: 'Obsidian Black',
    short: 'Matte black',
    description: 'Bead-blasted aluminium with a deep ceramic coat. Absorbs light, reveals form.',
    swatch: 'linear-gradient(145deg,#2a2a2c,#0b0b0c)',
    metal: { color: '#1b1b1d', metalness: 0.55, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.6, anisotropy: 0 },
    trim: { color: '#3a3a3d', metalness: 0.9, roughness: 0.35 },
    accent: '#8fc8ff',
  },
  aluminium: {
    id: 'aluminium',
    name: 'Brushed Aluminium',
    short: 'Aluminium',
    description: 'Aerospace 6061 alloy, hand-brushed along the orbit line for a living, directional sheen.',
    swatch: 'linear-gradient(145deg,#e9eaec,#9fa3a8)',
    metal: { color: '#c8cbd0', metalness: 1, roughness: 0.34, clearcoat: 0, clearcoatRoughness: 0.4, anisotropy: 0.85 },
    trim: { color: '#7d8186', metalness: 1, roughness: 0.25 },
    accent: '#ffffff',
  },
  titanium: {
    id: 'titanium',
    name: 'Natural Titanium',
    short: 'Titanium',
    description: 'Grade 5 titanium, PVD-finished. Warm, dense, 40% lighter than steel.',
    swatch: 'linear-gradient(145deg,#b9b2a8,#6f6a63)',
    metal: { color: '#9d968c', metalness: 1, roughness: 0.24, clearcoat: 0.55, clearcoatRoughness: 0.18, anisotropy: 0.35 },
    trim: { color: '#58534d', metalness: 1, roughness: 0.3 },
    accent: '#ffb68a',
  },
}

export const FINISH_ORDER: FinishId[] = ['black', 'aluminium', 'titanium']
