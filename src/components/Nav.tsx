import { SECTION_LIST, type SectionId } from '../config/sections'
import { scrollToSection } from '../animation/lenis'
import { useStore } from '../state/store'

const LINKS: SectionId[] = ['design', 'engineering', 'materials', 'experience']

export function Nav() {
  const section = useStore((s) => s.section)
  const setSpecsOpen = useStore((s) => s.setSpecsOpen)
  return (
    <header className="nav">
      <button className="nav__brand" onClick={() => scrollToSection('hero')} aria-label="Back to top">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
        ORBITAL
      </button>
      <nav className="nav__links" aria-label="Sections">
        {LINKS.map((id) => (
          <button key={id} className={section === id ? 'is-active' : ''} onClick={() => scrollToSection(id)}>
            {SECTION_LIST.find((s) => s.id === id)!.label}
          </button>
        ))}
      </nav>
      <button className="nav__cta" onClick={() => setSpecsOpen(true)}>
        Tech specs
      </button>
    </header>
  )
}

export function ProgressRail() {
  const section = useStore((s) => s.section)
  const idx = SECTION_LIST.findIndex((s) => s.id === section)
  return (
    <aside className="rail" aria-label="Section progress">
      {SECTION_LIST.map((s, i) => (
        <button key={s.id} className={`rail__item ${i === idx ? 'is-active' : ''} ${i < idx ? 'is-past' : ''}`} onClick={() => scrollToSection(s.id)} aria-label={`Go to ${s.label}`}>
          <span className="rail__label mono">{String(i + 1).padStart(2, '0')} {s.label}</span>
          <span className="rail__dot" />
        </button>
      ))}
    </aside>
  )
}
