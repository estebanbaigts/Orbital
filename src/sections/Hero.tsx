import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Section } from './Section'
import { useStore } from '../state/store'
import { rig } from '../state/rig'
import { useStepSwap } from '../animation/useStepSwap'
import { getLenis, scrollToSection } from '../animation/lenis'
import { DragSurface } from '../components/DragSurface'

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const ready = useStore((s) => s.ready)
  const section = useStore((s) => s.section)
  useStepSwap(ref, ready && section === 'hero' ? 0 : -1, { delay: 0.5, stagger: 0.06 })

  // Loader finished: bring the product in, unlock scrolling, re-measure triggers.
  useEffect(() => {
    if (!ready) return
    gsap.to(rig, { intro: 1, duration: 2.8, ease: 'expo.out' })
    getLenis()?.start()
    ScrollTrigger.refresh()
  }, [ready])

  return (
    <Section id="hero" ref={ref} label="ORBITAL — introduction">
      <DragSurface className="hero">
        <div className="hero__top" data-step="0">
          <p className="mono reveal">Introducing ORBITAL One</p>
          <p className="mono reveal hero__hint">Wireless over-ear · Adaptive ANC</p>
        </div>
        <div className="hero__bottom" data-step="0">
          <h1 className="hero__title" aria-label="ORBITAL">
            {'ORBITAL'.split('').map((c, i) => (
              <span key={i} className="reveal" aria-hidden>{c}</span>
            ))}
          </h1>
          <div className="hero__row">
            <p className="hero__slogan reveal">Sound beyond limits.</p>
            <button className="btn btn--primary reveal" onClick={() => scrollToSection('design')}>
              Explore the product
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden><path d="M12 4v16M5 13l7 7 7-7" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg>
            </button>
          </div>
        </div>
        <div className="scroll-cue" data-step="0" aria-hidden>
          <span className="reveal mono">Scroll</span>
          <span className="reveal scroll-cue__line" />
        </div>
      </DragSurface>
    </Section>
  )
}
