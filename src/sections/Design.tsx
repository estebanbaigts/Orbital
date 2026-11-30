import { useRef } from 'react'
import { Section } from './Section'
import { useStore } from '../state/store'
import { useStepSwap } from '../animation/useStepSwap'
import { DESIGN_POINTS } from '../data/content'

export function Design() {
  const ref = useRef<HTMLElement>(null)
  const step = useStore((s) => s.designStep)
  useStepSwap(ref, step)
  return (
    <Section id="design" ref={ref} label="Design">
      <div className="design">
        <div className="design__head">
          <span className="mono">02 · Design</span>
          <div className="steps" aria-hidden>
            {DESIGN_POINTS.map((_, i) => (
              <span key={i} className={`steps__tick ${i <= step ? 'is-on' : ''}`} />
            ))}
          </div>
        </div>
        <div className="design__copy">
          {DESIGN_POINTS.map((p, i) => (
            <article key={p.kicker} className="panel" data-step={i} aria-hidden={i !== step}>
              <p className="mono panel__kicker reveal">
                <span>{String(i + 1).padStart(2, '0')} / 04</span> {p.kicker}
              </p>
              <h2 className="panel__title reveal">{p.title}</h2>
              <p className="panel__body reveal">{p.body}</p>
              <dl className="panel__spec reveal">
                {p.spec.map(([k, v]) => (
                  <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </div>
    </Section>
  )
}
