import { useRef } from 'react'
import { Section } from './Section'
import { useStore } from '../state/store'
import { useStepSwap } from '../animation/useStepSwap'
import { COMPONENTS } from '../data/content'

export function Engineering() {
  const ref = useRef<HTMLElement>(null)
  const step = useStore((s) => s.engStep)
  const section = useStore((s) => s.section)
  const phase = section !== 'engineering' ? -1 : step < 0 ? 0 : step < 5 ? 1 : 2
  useStepSwap(ref, phase)

  return (
    <Section id="engineering" ref={ref} label="Engineering">
      <div className="eng">
        <div className="eng__intro" data-step="0">
          <p className="mono reveal">03 — Engineering</p>
          <h2 className="display reveal">Engineered from<br />the inside out.</h2>
          <p className="lede reveal">312 components. Every one of them has a reason to be there.</p>
        </div>

        <div className="eng__list" data-step="1">
          <p className="mono reveal eng__count">
            Component <span>{String(Math.max(0, Math.min(step, 4)) + 1).padStart(2, '0')}</span> / 05
          </p>
          <ol>
            {COMPONENTS.map((c, i) => (
              <li key={c.id} className={`eng__item reveal ${i === step ? 'is-active' : ''}`}>
                <div className="eng__row">
                  <span className="mono eng__idx">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{c.name}</h3>
                  <span className="mono eng__spec">{c.spec}</span>
                </div>
                <div className="eng__body"><p>{c.body}</p></div>
              </li>
            ))}
          </ol>
        </div>

        <div className="eng__outro" data-step="2">
          <p className="mono reveal">Reassembled</p>
          <h2 className="display reveal">Precision that<br />disappears.</h2>
          <p className="lede reveal">Tolerances of two hundredths of a millimetre, so all you notice is the music.</p>
        </div>
      </div>
    </Section>
  )
}
