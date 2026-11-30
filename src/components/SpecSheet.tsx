import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useStore } from '../state/store'
import { SPECS, PRICES } from '../data/content'
import { FINISHES } from '../three/headphones/finishes'
import { FinishPicker } from './FinishPicker'
import { getLenis, scrollToSection } from '../animation/lenis'

/** Lets the sheet's fade-out finish before the page starts scrolling. */
const CLOSE_THEN_SCROLL_MS = 350

/** Side panel with full specs, finish selector and price. Opened by "Tech specs" and "Discover ORBITAL". */
export function SpecSheet() {
  const open = useStore((s) => s.specsOpen)
  const setOpen = useStore((s) => s.setSpecsOpen)
  const finish = useStore((s) => s.finish)
  const root = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const el = root.current!
    const lenis = getLenis()
    if (open) {
      lenis?.stop()
      el.hidden = false
      gsap.timeline()
        .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' })
        .fromTo(el.querySelector('.sheet__panel'), { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: 'expo.out' }, 0)
        .fromTo(el.querySelectorAll('.sheet__reveal'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out' }, 0.15)
      closeBtn.current?.focus()
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }
    if (!el.hidden) {
      gsap.to(el, { opacity: 0, duration: 0.4, ease: 'power2.in', onComplete: () => { el.hidden = true } })
      if (useStore.getState().ready) lenis?.start()
    }
  }, [open, setOpen])

  const f = FINISHES[finish]
  return (
    <div className="sheet" ref={root} hidden role="dialog" aria-modal="true" aria-label="ORBITAL technical specifications" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="sheet__panel" data-lenis-prevent>
        <div className="sheet__head sheet__reveal">
          <span className="mono">ORBITAL One — Technical specifications</span>
          <button ref={closeBtn} className="sheet__close" onClick={() => setOpen(false)} aria-label="Close specifications">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.4" /></svg>
          </button>
        </div>
        <h2 className="sheet__title sheet__reveal">{f.name}</h2>
        <p className="sheet__desc sheet__reveal">{f.description}</p>
        <div className="sheet__reveal"><FinishPicker compact /></div>
        <div className="sheet__price sheet__reveal">
          <span className="mono">From</span> <strong>€{PRICES[finish]}</strong>
        </div>
        {SPECS.map(([group, rows]) => (
          <section key={group} className="sheet__group sheet__reveal">
            <h3 className="mono">{group}</h3>
            <dl>
              {rows.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </section>
        ))}
        <div className="sheet__actions sheet__reveal">
          <button className="btn btn--ghost" onClick={() => { setOpen(false); setTimeout(() => scrollToSection('materials'), CLOSE_THEN_SCROLL_MS) }}>
            See finishes in 3D
          </button>
          <button className="btn btn--ghost" onClick={() => { setOpen(false); setTimeout(() => scrollToSection('hero'), CLOSE_THEN_SCROLL_MS) }}>
            Replay the experience
          </button>
        </div>
      </div>
    </div>
  )
}
