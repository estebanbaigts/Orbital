import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { ProductRig } from './ProductRig'
import { CameraRig } from './CameraRig'
import { Lighting } from './Lighting'
import { useStore } from '../state/store'

/** Precompiles every shader program once the scene is built, then reports readiness. */
function Warmup() {
  const { gl, scene, camera } = useThree()
  const frames = useRef(0)
  const markLoaded = useStore((s) => s.markLoaded)
  useEffect(() => {
    // let materials & environment mount first
    const id = requestAnimationFrame(() => {
      gl.compileAsync(scene, camera).then(() => markLoaded('shaders'))
    })
    return () => cancelAnimationFrame(id)
  }, [gl, scene, camera, markLoaded])
  // a few rendered frames = GPU uploads done, nothing will hitch on reveal
  useFrame(() => {
    if (++frames.current === 4) markLoaded('frame')
  })
  return null
}

export function Scene() {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, 1.75))
  return (
    <div className="stage" aria-hidden>
      <Canvas
        shadows="soft"
        dpr={dpr}
        camera={{ fov: 35, near: 0.1, far: 40, position: [0, 0.15, 5.6] }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <color attach="background" args={['#050506']} />
        <fog attach="fog" args={['#050506', 8, 18]} />
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(Math.min(window.devicePixelRatio, 1.75))} />
        <Lighting />
        <ProductRig />
        <CameraRig />
        <Warmup />
      </Canvas>
    </div>
  )
}
