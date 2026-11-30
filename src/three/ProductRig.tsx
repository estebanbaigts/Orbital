import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { rig, pointer, drag } from '../state/rig'
import { useStore } from '../state/store'
import { MODEL_SOURCE } from '../config/model'
import { ExplodeContext, applyExplode, type ExplodeItem } from './headphones/explode'
import { MaterialsContext } from './headphones/context'
import { applyFinishImmediate, createMaterials, disposeMaterials, setFinishTargets, updateMaterials } from './headphones/materials'
import { ProceduralHeadphones } from './headphones/ProceduralHeadphones'
import { GLBHeadphones } from './headphones/GLBHeadphones'

const TAU = Math.PI * 2
const { damp } = THREE.MathUtils

/**
 * Owns the product: materials, explode registry and the per-frame application of
 * the scroll rig (rotation, position, explode, focus, finish) with critically
 * damped smoothing so every motion stays fluid regardless of scroll input.
 */
export function ProductRig() {
  const group = useRef<THREE.Group>(null)
  const materials = useMemo(createMaterials, [])
  const explodeList = useMemo<ExplodeItem[]>(() => [], [])
  const cur = useRef({ rotX: rig.rotX, rotY: rig.rotY, rotZ: 0, posX: 0, posY: 0, scale: 0.0001, explode: 0, spin: 0, px: 0, py: 0, glow: 0 })

  useLayoutEffect(() => {
    applyFinishImmediate(materials, useStore.getState().finish)
    useStore.getState().markLoaded('textures')
    return useStore.subscribe((s, p) => s.finish !== p.finish && setFinishTargets(materials, s.finish))
  }, [materials])
  useEffect(() => () => disposeMaterials(materials), [materials])

  // Children's layout effects run first, so every mesh exists here.
  // (A GLB loaded later inside Suspense sets its own shadow flags.)
  useLayoutEffect(() => {
    group.current?.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true
    })
  }, [])

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const c = cur.current
    // portrait screens centre the product (text sits below it)
    const portrait = state.size.width / state.size.height < 0.9

    // permanent hero rotation; when it fades out, settle on the nearest full turn
    c.spin += dt * 0.32 * rig.autoSpin
    if (rig.autoSpin < 0.5) c.spin = damp(c.spin, Math.round(c.spin / TAU) * TAU, 2.2, dt)

    // custom controls: drag with inertia, slow spring back when released
    if (!drag.active) {
      drag.yaw += drag.velocity
      drag.velocity *= Math.pow(0.04, dt)
      drag.yaw = damp(drag.yaw, 0, 0.5, dt)
      drag.pitch = damp(drag.pitch, 0, 1.5, dt)
    }

    c.px = damp(c.px, pointer.x, 2.5, dt)
    c.py = damp(c.py, pointer.y, 2.5, dt)

    const k = 3.2 // damping stiffness: higher = snappier follow
    c.rotX = damp(c.rotX, rig.rotX, k, dt)
    c.rotY = damp(c.rotY, rig.rotY, k, dt)
    c.rotZ = damp(c.rotZ, rig.rotZ, k, dt)
    c.posX = damp(c.posX, portrait ? 0 : rig.posX, k, dt)
    c.posY = damp(c.posY, rig.posY, k, dt)
    // hidden until the loader exits, then grows in during the intro
    c.scale = damp(c.scale, rig.scale * (0.86 + 0.14 * rig.intro) * (rig.intro > 0 ? 1 : 0.0001), 4, dt)
    c.explode = damp(c.explode, rig.explode, 4, dt)
    c.glow = damp(c.glow, rig.glow, 3, dt)

    const g = group.current!
    const float = Math.sin(state.clock.elapsedTime * 0.9) * 0.025 * (1 - c.explode * 0.6) // idle hover
    const introTurn = (1 - rig.intro) * -1.2 // enters with a quarter turn
    g.position.set(c.posX, c.posY + float, 0)
    g.scale.setScalar(c.scale)
    g.rotation.set(
      c.rotX + c.py * 0.08 + drag.pitch,
      c.rotY + c.spin + c.px * 0.22 + drag.yaw + introTurn,
      c.rotZ,
    )

    applyExplode(explodeList, c.explode)
    updateMaterials(materials, rig.focus, dt, c.glow, rig.dim)
  })

  return (
    <MaterialsContext.Provider value={materials}>
      <ExplodeContext.Provider value={explodeList}>
        <group ref={group} scale={0.0001}>
          {MODEL_SOURCE.type === 'glb' ? (
            <Suspense fallback={null}>
              <GLBHeadphones url={MODEL_SOURCE.url} />
            </Suspense>
          ) : (
            <ProceduralHeadphones />
          )}
        </group>
      </ExplodeContext.Provider>
    </MaterialsContext.Provider>
  )
}
