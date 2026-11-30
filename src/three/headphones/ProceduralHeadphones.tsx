import { useEffect, useMemo } from 'react'
import { createGeometries, disposeGeometries, type Geometries } from './geometries'
import { Explodable } from './explode'
import { useMaterials } from './context'
import type { Materials } from './materials'

/**
 * ORBITAL One — procedural model.
 *
 * Hierarchy
 *   ProceduralHeadphones
 *   ├─ headband            (outer band, cushion, orbit line, end blocks)
 *   ├─ side_L / side_R     (slider, stem, yoke, hinges)
 *   │   └─ cup             (rotated so local +Y faces away from the head)
 *   │       ├─ shell       (lathe shell, ANC microphones)
 *   │       ├─ cap         (brushed cap, orbit ring light, logo)
 *   │       ├─ battery
 *   │       ├─ pcb         (board, SoC, contacts)
 *   │       ├─ driver      (cone, magnet, voice coil, frame)
 *   │       ├─ baffle      (acoustic mesh)
 *   │       └─ cushion
 *
 * Node names match the GLB naming convention documented in GLBHeadphones.tsx.
 */
export function ProceduralHeadphones() {
  const g = useMemo(createGeometries, [])
  const m = useMaterials()
  useEffect(() => () => disposeGeometries(g), [g])

  return (
    <group name="orbital" position={[0, -0.22, 0]}>
      <Explodable name="headband" position={[0, 0.35, 0]} offset={[0, 0.5, 0]}>
        <mesh geometry={g.band} material={m.bandMetal} scale={[1, 1, 2.6]} />
        <mesh geometry={g.bandCushion} material={m.bandCushion} rotation={[0, 0, 0.31]} scale={[1, 1, 1.7]} />
        <mesh geometry={g.bandLine} material={m.ring} rotation={[0, 0, Math.PI / 2 - 0.575]} />
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={g.bandEnd} material={m.bandMetal} position={[s, -0.03, 0]} scale={[0.9, 1, 1.9]} />
        ))}
      </Explodable>
      <Side g={g} m={m} side={-1} />
      <Side g={g} m={m} side={1} />
    </group>
  )
}

function Side({ g, m, side }: { g: Geometries; m: Materials; side: -1 | 1 }) {
  return (
    <Explodable name={side < 0 ? 'side_L' : 'side_R'} position={[side * 1.0, -0.45, 0]} offset={[side * 0.34, -0.12, 0]}>
      {/* telescopic slider */}
      <mesh geometry={g.slider} material={m.slider} position={[0, 0.74, 0]} />
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} geometry={g.sliderNotch} material={m.hinge} position={[0, 0.62 + i * 0.045, 0]} />
      ))}
      <mesh geometry={g.stem} material={m.yoke} position={[0, 0.56, 0]} />
      {/* yoke wraps the cup and pivots at front/back */}
      <mesh geometry={g.yoke} material={m.yoke} rotation={[0, Math.PI / 2, 0]} />
      {[-1, 1].map((z) => (
        <mesh key={z} geometry={g.hinge} material={m.hinge} position={[0, 0, z * 0.485]} rotation={[Math.PI / 2, 0, 0]} />
      ))}
      <Cup g={g} m={m} side={side} />
    </Explodable>
  )
}

function Cup({ g, m, side }: { g: Geometries; m: Materials; side: -1 | 1 }) {
  const X = Math.PI / 2
  return (
    <group name="cup" rotation={[0, 0, side < 0 ? X : -X]}>
      <group name="shell">
        <mesh geometry={g.shell} material={m.shell} />
        {[0.5, 2.2].map((a) => (
          <mesh key={a} geometry={g.mic} material={m.mic} position={[Math.cos(a) * 0.463, 0.02, Math.sin(a) * 0.463]} rotation={[0, -a, X]} />
        ))}
      </group>

      <Explodable name="cap" offset={[0, 0.8, 0]} delay={0}>
        <mesh geometry={g.cap} material={m.cap} position={[0, 0.172, 0]} />
        <mesh geometry={g.capInset} material={m.hinge} position={[0, 0.187, 0]} />
        <mesh geometry={g.ring} material={m.ring} position={[0, 0.19, 0]} rotation={[X, 0, 0]} />
        <mesh geometry={g.logoRing} material={m.cap} position={[0, 0.191, 0]} rotation={[X, 0, 0]} />
        <mesh geometry={g.logoDot} material={m.cap} position={[0, 0.191, 0]} />
      </Explodable>

      <Explodable name="battery" position={[0, 0.11, 0]} offset={[0, 0.56, 0]} delay={0.1}>
        <mesh geometry={g.battery} material={m.battery} />
        <mesh geometry={g.batteryLabel} material={m.gold} position={[0, 0, 0.07]} />
      </Explodable>

      <Explodable name="pcb" position={[0, 0.045, 0]} offset={[0, 0.36, 0]} delay={0.2}>
        <mesh geometry={g.pcb} material={m.pcb} />
        <mesh geometry={g.chip} material={m.chip} position={[0.02, 0.012, -0.03]} rotation={[0, 0.3, 0]} />
        {[[-0.16, 0.06], [0.16, 0.08], [-0.05, 0.17], [0.12, -0.15], [-0.17, -0.1]].map(([x, z], i) => (
          <mesh key={i} geometry={g.chipSmall} material={i % 2 ? m.chip : m.gold} position={[x, 0.011, z]} rotation={[0, i, 0]} />
        ))}
        <mesh geometry={g.contactRing} material={m.gold} position={[0, 0.008, 0]} rotation={[X, 0, 0]} />
      </Explodable>

      <Explodable name="driver" position={[0, -0.06, 0]} offset={[0, -0.38, 0]} delay={0.2}>
        <mesh geometry={g.cone} material={m.cone} />
        <mesh geometry={g.magnet} material={m.magnet} position={[0, 0.06, 0]} />
        <mesh geometry={g.coil} material={m.coil} position={[0, 0.035, 0]} rotation={[X, 0, 0]} />
        <mesh geometry={g.frame} material={m.frame} position={[0, -0.028, 0]} rotation={[X, 0, 0]} />
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} geometry={g.spoke} material={m.frame} position={[Math.cos((i * X) + 0.78) * 0.19, 0.0, Math.sin((i * X) + 0.78) * 0.19]} rotation={[0, -(i * X) - 0.78, 0.2]} />
        ))}
      </Explodable>

      <Explodable name="baffle" position={[0, -0.125, 0]} offset={[0, -0.5, 0]} delay={0.15}>
        <mesh geometry={g.baffle} material={m.mesh} rotation={[X, 0, 0]} />
      </Explodable>

      <Explodable name="cushion" position={[0, -0.175, 0]} offset={[0, -0.72, 0]} delay={0.05}>
        <mesh geometry={g.cushion} material={m.cushion} rotation={[X, 0, 0]} scale={[1, 1, 0.78]} />
      </Explodable>
    </group>
  )
}
