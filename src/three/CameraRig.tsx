import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { rig } from '../state/rig'

const { damp, clamp } = THREE.MathUtils

/** Camera follows the rig targets; distance adapts to viewport aspect so the product always fits. */
export function CameraRig() {
  const cur = useRef({ x: rig.camX, y: rig.camY, z: rig.camZ, tx: 0, ty: 0, tz: 0 })
  const target = useRef(new THREE.Vector3())
  const dir = useRef(new THREE.Vector3())

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const c = cur.current
    const aspect = state.size.width / state.size.height
    const portrait = aspect < 0.9
    const k = 2.6
    c.x = damp(c.x, rig.camX, k, dt)
    c.y = damp(c.y, rig.camY, k, dt)
    c.z = damp(c.z, rig.camZ, k, dt)
    c.tx = damp(c.tx, portrait ? rig.tgtX * 0.35 : rig.tgtX, k, dt)
    c.ty = damp(c.ty, rig.tgtY - (portrait ? 0.55 : 0), k, dt)
    c.tz = damp(c.tz, rig.tgtZ, k, dt)

    // on narrow screens push the camera back along its view direction
    const fit = aspect < 1.25 ? clamp(Math.pow(1.25 / aspect, 0.72), 1, 2.2) : 1
    target.current.set(c.tx, c.ty, c.tz)
    dir.current.set(c.x, c.y, c.z).sub(target.current).multiplyScalar(fit)
    state.camera.position.copy(target.current).add(dir.current)
    state.camera.lookAt(target.current)
    // keep depth fog relative to the product so pulled-back mobile framings stay crisp
    const fog = state.scene.fog as THREE.Fog | null
    if (fog) {
      const dist = dir.current.length()
      fog.near = dist + 2.5
      fog.far = dist + 13
    }
  })
  return null
}
