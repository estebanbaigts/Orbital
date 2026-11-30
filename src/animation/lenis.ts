import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SECTIONS, type SectionId } from '../config/sections'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

export function initLenis() {
  if (lenis) return lenis
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
  lenis = new Lenis({
    duration: 1.3,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.9,
  })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis?.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  lenis.stop()
  return lenis
}

export const getLenis = () => lenis

/** Scroll to a position expressed in the choreography's vh unit. */
export function scrollToVh(vh: number, opts: { immediate?: boolean; duration?: number } = {}) {
  const y = (vh / 100) * window.innerHeight
  if (lenis) lenis.scrollTo(y, { duration: opts.duration ?? 2.2, immediate: opts.immediate, force: true })
  else window.scrollTo({ top: y, behavior: 'smooth' })
}

/** Entry points tuned so each section lands on its first meaningful frame. */
const ENTRY: Record<SectionId, number> = {
  hero: 0,
  design: SECTIONS.design.start + 18,
  engineering: SECTIONS.engineering.start + 5,
  materials: SECTIONS.materials.start + 10,
  experience: SECTIONS.experience.start + 12,
  final: SECTIONS.final.start,
}

export function scrollToSection(id: SectionId) {
  scrollToVh(ENTRY[id])
}
