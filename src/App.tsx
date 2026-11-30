import { useEffect, useRef } from 'react'
import { Scene } from './three/Scene'
import { Loader } from './components/Loader'
import { Nav, ProgressRail } from './components/Nav'
import { SpecSheet } from './components/SpecSheet'
import { Hero } from './sections/Hero'
import { Design } from './sections/Design'
import { Engineering } from './sections/Engineering'
import { Materials } from './sections/Materials'
import { Experience } from './sections/Experience'
import { FinalCTA } from './sections/FinalCTA'
import { initLenis } from './animation/lenis'
import { createChoreography } from './animation/choreography'
import { pointer } from './state/rig'
import { useStore } from './state/store'

export default function App() {
  const root = useRef<HTMLElement>(null)
  const ready = useStore((s) => s.ready)

  useEffect(() => {
    initLenis()
    const kill = createChoreography(root.current!)

    const markFonts = () => useStore.getState().markLoaded('fonts')
    const fallback = setTimeout(markFonts, 3000) // never block on a slow font CDN
    document.fonts?.ready.then(markFonts)

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      kill()
      clearTimeout(fallback)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <>
      <Scene />
      <div className={`ui ${ready ? 'is-ready' : ''}`}>
        <Nav />
        <ProgressRail />
      </div>
      <main ref={root} className="scroll-root">
        <Hero />
        <Design />
        <Engineering />
        <Materials />
        <Experience />
        <FinalCTA />
      </main>
      <div className="vignette" aria-hidden />
      <div className="grain" aria-hidden />
      <SpecSheet />
      <Loader />
    </>
  )
}
