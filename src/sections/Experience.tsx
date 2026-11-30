import { useRef } from 'react'
import { Section } from './Section'
import { useStore } from '../state/store'
import { useStepSwap } from '../animation/useStepSwap'
import { EXPERIENCE_LINES } from '../data/content'

export function Experience() {
  const ref = useRef<HTMLElement>(null)
  const step = useStore((s) => s.expStep)
  useStepSwap(ref, step, { stagger: 0.1 })
  return (
    <Section id="experience" ref={ref} label="Experience">
      <div className="exp">
        <p className="mono exp__kicker">05 · Experience</p>
        {EXPERIENCE_LINES.map((l, i) => (
          <div key={l.title} className={`exp__line exp__line--${i}`} data-step={i}>
            <p className="mono reveal">{String(i + 1).padStart(2, '0')}</p>
            <h2 className="exp__title reveal">{l.title}</h2>
            <p className="lede reveal">{l.body}</p>
          </div>
        ))}
        <div className="exp__meter" aria-hidden>
          {EXPERIENCE_LINES.map((_, i) => <span key={i} className={i <= step ? 'is-on' : ''} />)}
        </div>
      </div>
    </Section>
  )
}
