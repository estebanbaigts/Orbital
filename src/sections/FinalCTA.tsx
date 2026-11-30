import { useRef } from 'react'
import { Section } from './Section'
import { useStore } from '../state/store'
import { useStepSwap } from '../animation/useStepSwap'
import { FINISHES } from '../three/headphones/finishes'

export function FinalCTA() {
  const ref = useRef<HTMLElement>(null)
  const section = useStore((s) => s.section)
  const finish = useStore((s) => s.finish)
  const setSpecsOpen = useStore((s) => s.setSpecsOpen)
  useStepSwap(ref, section === 'final' ? 0 : -1, { delay: 0.35, stagger: 0.08 })
  return (
    <Section id="final" ref={ref} label="Discover ORBITAL">
      <div className="final">
        <div className="final__top" data-step="0">
          <p className="mono reveal">ORBITAL One · {FINISHES[finish].name}</p>
          <h2 className="final__title">
            <span className="reveal">Sound</span> <span className="reveal">beyond</span> <span className="reveal">limits.</span>
          </h2>
        </div>
        <div className="final__bottom" data-step="0">
          <button className="btn btn--primary btn--lg reveal" onClick={() => setSpecsOpen(true)}>
            Discover ORBITAL
          </button>
          <p className="mono reveal final__legal">© 2026 ORBITAL Audio — a concept product experience.</p>
        </div>
      </div>
    </Section>
  )
}
