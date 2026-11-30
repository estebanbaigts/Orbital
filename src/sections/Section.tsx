import { forwardRef, type ReactNode } from 'react'
import { SECTIONS, type SectionId } from '../config/sections'

/** A section whose height comes from the choreography config, with a sticky full-viewport stage. */
export const Section = forwardRef<HTMLElement, { id: SectionId; className?: string; children: ReactNode; label: string }>(
  function Section({ id, className = '', children, label }, ref) {
    return (
      <section id={id} ref={ref} className={`section section--${id} ${className}`} style={{ height: `${SECTIONS[id].h}vh` }} aria-label={label}>
        <div className="section__sticky">{children}</div>
      </section>
    )
  },
)
