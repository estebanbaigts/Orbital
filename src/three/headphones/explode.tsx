import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'

/**
 * Explode system. Any sub-tree wrapped in <Explodable> registers its rest
 * position and an exploded offset (in its parent's local space). ProductRig
 * drives every registered node from one scalar (rig.explode), with a per-part
 * delay so components separate in sequence rather than all at once.
 */
export interface ExplodeItem {
  obj: THREE.Object3D
  base: THREE.Vector3
  offset: THREE.Vector3
  delay: number
}

export const ExplodeContext = createContext<ExplodeItem[] | null>(null)

type V3 = [number, number, number]

export function Explodable({ position = [0, 0, 0], offset, delay = 0, children, name }: {
  position?: V3
  offset: V3
  delay?: number
  children: ReactNode
  name?: string
}) {
  const ref = useRef<THREE.Group>(null)
  const list = useContext(ExplodeContext)
  useLayoutEffect(() => {
    if (!list || !ref.current) return
    const item: ExplodeItem = {
      obj: ref.current,
      base: new THREE.Vector3(...position),
      offset: new THREE.Vector3(...offset),
      delay,
    }
    list.push(item)
    return () => {
      const i = list.indexOf(item)
      if (i >= 0) list.splice(i, 1)
    }
    // Registered once on mount: position/offset are static design data.
  }, [list])
  return (
    <group ref={ref} position={position} name={name}>
      {children}
    </group>
  )
}

const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * Moves every registered node for an explode amount `e` (0 … 1).
 * A part starts moving once `e` passes its delay and finishes 0.6 later,
 * which produces the staggered "parts peel away one by one" effect.
 */
export function applyExplode(list: ExplodeItem[], e: number) {
  for (const it of list) {
    const k = smooth(THREE.MathUtils.clamp((e - it.delay) / (1 - 0.4), 0, 1))
    it.obj.position.copy(it.base).addScaledVector(it.offset, k)
  }
}
