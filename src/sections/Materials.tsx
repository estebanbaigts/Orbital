import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Section } from './Section'
import { useStore } from '../state/store'
import { useStepSwap } from '../animation/useStepSwap'
import { FinishPicker } from '../components/FinishPicker'
import { DragSurface } from '../components/DragSurface'
import { FINISHES } from '../three/headphones/finishes'
import { PRICES } from '../data/content'

export function Materials() {
  const ref = useRef<HTMLElement>(null)
  const section = useStore((s) => s.section)
  const finish = useStore((s) => s.finish)
  useStepSwap(ref, section === 'materials' ? 0 : -1)
  const f = FINISHES[finish]
  const first = useRef(true)
  useEffect(() => {
    if (first.current) return void (first.current = false)
    const els = ref.current?.querySelectorAll('.mat__name, .mat__desc, .mat__price')
    if (els && useStore.getState().section === 'materials')
      gsap.fromTo(els, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out', overwrite: true })
  }, [finish])
  return (
    <Section id="materials" ref={ref} label="Materials">
      <DragSurface className="mat">
        <div className="mat__head" data-step="0">
          <p className="mono reveal">04 — Materials</p>
          <h2 className="display reveal">Three finishes.<br />One obsession.</h2>
        </div>
        <div className="mat__info" data-step="0" aria-live="polite">
          <p className="mono reveal">Selected finish</p>
          <h3 className="reveal mat__name" >{f.name}</h3>
          <p className="reveal mat__desc">{f.description}</p>
          <p className="reveal mono mat__price">From €{PRICES[finish]}</p>
        </div>
        <div className="mat__picker" data-step="0">
          <div className="reveal"><FinishPicker /></div>
          <p className="mono reveal mat__hint">
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" stroke="currentColor" strokeWidth="1.4" fill="none" /></svg>
            Drag to rotate
          </p>
        </div>
      </DragSurface>
    </Section>
  )
}
