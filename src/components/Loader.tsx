import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useStore } from '../state/store'

const LABEL = { fonts: 'Typography', textures: 'Surfaces', shaders: 'Light', frame: 'Stage' } as const

/** Real loading: progress reflects fonts, procedural textures, shader compilation and the first rendered frames. */
export function Loader() {
  const loaded = useStore((s) => s.loaded)
  const setReady = useStore((s) => s.setReady)
  const root = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const shown = useRef({ v: 0 })
  const done = useRef(false)
  const [gone, setGone] = useState(false)

  const keys = Object.keys(loaded) as (keyof typeof loaded)[]
  const count = keys.filter((k) => loaded[k]).length
  const target = (count / keys.length) * 100
  const pending = keys.find((k) => !loaded[k])

  useEffect(() => {
    const tw = gsap.to(shown.current, {
      v: target,
      duration: target === 100 ? 0.9 : 1.6,
      ease: 'power2.out',
      onUpdate: () => {
        const v = Math.round(shown.current.v)
        if (num.current) num.current.textContent = String(v).padStart(3, '0')
        if (bar.current) bar.current.style.transform = `scaleX(${shown.current.v / 100})`
      },
      onComplete: () => {
        if (target < 100 || done.current) return
        done.current = true
        gsap.timeline({ onComplete: () => setGone(true) })
          .to('.loader__inner', { opacity: 0, y: -20, duration: 0.6, ease: 'power2.in' })
          .add(() => setReady(), '-=0.1')
          .to(root.current, { opacity: 0, duration: 1.1, ease: 'power2.inOut' }, '-=0.15')
      },
    })
    return () => {
      tw.kill()
    }
  }, [target, setReady])

  if (gone) return null
  return (
    <div className="loader" ref={root} role="status" aria-live="polite">
      <div className="loader__inner">
        <div className="loader__orbit" aria-hidden>
          <span />
        </div>
        <div className="loader__brand">ORBITAL</div>
        <div className="loader__meta">
          <span className="mono">{pending ? `Preparing ${LABEL[pending]}` : 'Ready'}</span>
          <span className="mono" ref={num}>000</span>
        </div>
        <div className="loader__track">
          <div className="loader__bar" ref={bar} />
        </div>
      </div>
    </div>
  )
}
