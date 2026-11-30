import { useContext, useLayoutEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { ExplodeContext } from './explode'
import { useMaterials } from './context'
import { MAT_KEYS, type MatKey } from './materials'

/**
 * Drop-in replacement for <ProceduralHeadphones> using a production GLB.
 *
 * Naming contract (Blender object names):
 *   Nodes  : headband, side_L, side_R, cap, battery, pcb, driver, baffle, cushion
 *            (cap…cushion live under each side; their local +Y must point away from the head)
 *   Meshes : prefix with a material key + "__", e.g. "shell__outer", "ring__light".
 *            Valid keys: see MAT_KEYS in materials.ts. Unprefixed meshes keep their own material.
 *
 * Every named node is registered in the explode system with the same offsets as
 * the procedural model, so all scroll choreography keeps working unchanged.
 */
/** Same explode offsets as the procedural model (local space of each node's parent). */
const EXPLODE: Record<string, { offset: [number, number, number]; delay: number }> = {
  headband: { offset: [0, 0.5, 0], delay: 0 },
  side_L: { offset: [-0.34, -0.12, 0], delay: 0 },
  side_R: { offset: [0.34, -0.12, 0], delay: 0 },
  cap: { offset: [0, 0.8, 0], delay: 0 },
  battery: { offset: [0, 0.56, 0], delay: 0.1 },
  pcb: { offset: [0, 0.36, 0], delay: 0.2 },
  driver: { offset: [0, -0.38, 0], delay: 0.2 },
  baffle: { offset: [0, -0.5, 0], delay: 0.15 },
  cushion: { offset: [0, -0.72, 0], delay: 0.05 },
}

export function GLBHeadphones({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const model = useMemo(() => scene.clone(true), [scene])
  const mats = useMaterials()
  const list = useContext(ExplodeContext)

  useLayoutEffect(() => {
    if (!list) return
    const added: typeof list = []
    model.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = o.receiveShadow = true
        const key = o.name.split('__')[0] as MatKey
        if (MAT_KEYS.includes(key)) (o as THREE.Mesh).material = mats[key]
      }
      const cfg = EXPLODE[o.name]
      if (cfg) {
        const item = { obj: o, base: o.position.clone(), offset: new THREE.Vector3(...cfg.offset), delay: cfg.delay }
        list.push(item)
        added.push(item)
      }
    })
    return () => added.forEach((it) => list.splice(list.indexOf(it), 1))
  }, [model, mats, list])

  return <primitive object={model} />
}
