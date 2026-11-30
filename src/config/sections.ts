/**
 * Scroll choreography source of truth.
 * Every section height is expressed in viewport heights (vh). The master GSAP
 * timeline uses the same unit, so timeline time === scrollY / innerHeight * 100.
 */
export type SectionId = 'hero' | 'design' | 'engineering' | 'materials' | 'experience' | 'final'

export const SECTION_LIST: { id: SectionId; label: string; h: number }[] = [
  { id: 'hero', label: 'Orbital', h: 100 },
  { id: 'design', label: 'Design', h: 400 },
  { id: 'engineering', label: 'Engineering', h: 420 },
  { id: 'materials', label: 'Materials', h: 220 },
  { id: 'experience', label: 'Experience', h: 360 },
  { id: 'final', label: 'Discover', h: 100 },
]

export const SECTIONS = (() => {
  let acc = 0
  const map = {} as Record<SectionId, { start: number; h: number; end: number; stickyEnd: number }>
  for (const s of SECTION_LIST) {
    map[s.id] = { start: acc, h: s.h, end: acc + s.h, stickyEnd: acc + s.h - 100 }
    acc += s.h
  }
  return map
})()

export const TOTAL_VH = SECTION_LIST.reduce((a, s) => a + s.h, 0)
/** Scrollable distance in vh — also the master timeline duration. */
export const SCROLL_VH = TOTAL_VH - 100
