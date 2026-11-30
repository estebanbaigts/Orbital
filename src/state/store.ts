import { create } from 'zustand'
import type { SectionId } from '../config/sections'
import type { FinishId } from '../three/headphones/finishes'

export type LoadStage = 'fonts' | 'textures' | 'shaders' | 'frame'

interface OrbitalState {
  loaded: Record<LoadStage, boolean>
  ready: boolean
  finish: FinishId
  section: SectionId
  designStep: number
  engStep: number
  expStep: number
  specsOpen: boolean
  markLoaded: (s: LoadStage) => void
  setReady: () => void
  setFinish: (f: FinishId) => void
  setSpecsOpen: (o: boolean) => void
  setScrollState: (p: Partial<Pick<OrbitalState, 'section' | 'designStep' | 'engStep' | 'expStep'>>) => void
}

export const useStore = create<OrbitalState>((set, get) => ({
  loaded: { fonts: false, textures: false, shaders: false, frame: false },
  ready: false,
  finish: 'titanium',
  section: 'hero',
  designStep: -1,
  engStep: -1,
  expStep: -1,
  specsOpen: false,
  markLoaded: (s) => !get().loaded[s] && set({ loaded: { ...get().loaded, [s]: true } }),
  setReady: () => set({ ready: true }),
  setFinish: (finish) => set({ finish }),
  setSpecsOpen: (specsOpen) => set({ specsOpen }),
  setScrollState: (p) => {
    const s = get()
    const changed = (Object.keys(p) as (keyof typeof p)[]).some((k) => s[k] !== p[k])
    if (changed) set(p)
  },
}))
