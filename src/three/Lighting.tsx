import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { rig } from '../state/rig'

const { damp } = THREE.MathUtils

/**
 * Studio lighting: a baked HDR-like environment made of Lightformers (no network
 * HDRI), a shadow-casting key light, a cool rim, and a moving "sweep" light used
 * for cinematic passes in the Experience section.
 */
export function Lighting() {
  const key = useRef<THREE.DirectionalLight>(null)
  const rim = useRef<THREE.SpotLight>(null)
  const sweep = useRef<THREE.SpotLight>(null)
  const shadow = useRef<THREE.ShadowMaterial>(null)
  const scene = useThree((s) => s.scene)
  const cur = useRef({ key: 1, env: 1, sweep: -1.4, sweepI: 0, floor: 0.42 })

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const c = cur.current
    c.key = damp(c.key, rig.key, 3, dt)
    c.env = damp(c.env, rig.env, 3, dt)
    c.sweep = damp(c.sweep, rig.sweep, 3, dt)
    c.sweepI = damp(c.sweepI, rig.sweepIntensity, 3, dt)
    c.floor = damp(c.floor, rig.floor, 3, dt)
    const t = state.clock.elapsedTime
    key.current!.intensity = 2.6 * c.key
    key.current!.position.set(3 + Math.sin(t * 0.2) * 0.6, 5, 3.5)
    rim.current!.intensity = 40 * (0.6 + 0.4 * c.key)
    sweep.current!.intensity = 140 * c.sweepI
    sweep.current!.position.set(c.sweep * 3.2, 1.6, 2.6)
    scene.environmentIntensity = c.env
    shadow.current!.opacity = c.floor
  })

  return (
    <>
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#000']} />
        {/* overhead softbox */}
        <Lightformer form="rect" intensity={2.2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        {/* vertical strip boxes */}
        <Lightformer form="rect" intensity={3} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[1.2, 8, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[0.8, 8, 1]} />
        {/* warm kicker & cool fill */}
        <Lightformer form="ring" color="#ffd9b8" intensity={1.4} position={[2.5, -1.5, 4]} scale={2} onUpdate={(s) => s.lookAt(0, 0, 0)} />
        <Lightformer form="rect" color="#9fc4ff" intensity={0.8} position={[-2, -3, -4]} scale={[6, 2, 1]} onUpdate={(s) => s.lookAt(0, 0, 0)} />
      </Environment>

      <ambientLight intensity={0.06} />
      <directionalLight
        ref={key}
        castShadow
        position={[3, 5, 3.5]}
        intensity={2.6}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-near={1}
        shadow-camera-far={14}
        shadow-radius={6}
      />
      <spotLight ref={rim} position={[-3.5, 2.5, -3.5]} angle={0.6} penumbra={1} color="#b9d4ff" intensity={40} distance={14} decay={2} />
      <spotLight ref={sweep} position={[-4, 1.6, 2.6]} angle={0.35} penumbra={0.9} color="#fff2e6" intensity={0} distance={10} decay={2} />

      {/* shadow catcher */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.75, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial ref={shadow} transparent opacity={0.42} />
      </mesh>
    </>
  )
}
