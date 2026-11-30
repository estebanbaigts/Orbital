import * as THREE from 'three'

const v2 = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y))

/**
 * All procedural geometry, built once and shared by both ear cups.
 * Units: 1 ≈ 9 cm. Cup local frame: +Y points away from the head.
 */
export function createGeometries() {
  const g = {
    // ── Headband ────────────────────────────────────────────
    band: new THREE.TorusGeometry(1.0, 0.036, 24, 160, Math.PI),
    bandCushion: new THREE.TorusGeometry(0.935, 0.04, 20, 120, Math.PI - 0.62),
    bandLine: new THREE.TorusGeometry(1.037, 0.0045, 8, 120, 1.15),
    bandEnd: new THREE.CylinderGeometry(0.05, 0.05, 0.13, 32),

    // ── Suspension ──────────────────────────────────────────
    slider: new THREE.BoxGeometry(0.04, 0.34, 0.085),
    sliderNotch: new THREE.BoxGeometry(0.042, 0.006, 0.07),
    stem: new THREE.CylinderGeometry(0.028, 0.034, 0.12, 24),
    yoke: new THREE.TorusGeometry(0.505, 0.019, 16, 96, Math.PI),
    hinge: new THREE.CylinderGeometry(0.034, 0.034, 0.06, 24),

    // ── Ear cup shell ───────────────────────────────────────
    shell: new THREE.LatheGeometry(
      v2([
        [0.392, -0.13], [0.43, -0.122], [0.452, -0.095], [0.463, -0.035], [0.462, 0.045],
        [0.45, 0.108], [0.425, 0.148], [0.386, 0.168], [0.355, 0.172],
      ]),
      112,
    ),
    cap: new THREE.CylinderGeometry(0.362, 0.37, 0.028, 96),
    capInset: new THREE.CylinderGeometry(0.3, 0.3, 0.006, 96),
    ring: new THREE.TorusGeometry(0.336, 0.0055, 12, 160),
    logoRing: new THREE.TorusGeometry(0.05, 0.0045, 10, 64),
    logoDot: new THREE.CylinderGeometry(0.012, 0.012, 0.006, 24),
    mic: new THREE.CylinderGeometry(0.012, 0.012, 0.012, 16),

    // ── Comfort ─────────────────────────────────────────────
    cushion: new THREE.TorusGeometry(0.33, 0.086, 32, 112),
    baffle: new THREE.CircleGeometry(0.36, 96),

    // ── Driver (40 mm beryllium-coated) ─────────────────────
    cone: new THREE.LatheGeometry(
      v2([[0.0, 0.03], [0.045, 0.028], [0.1, 0.012], [0.2, -0.012], [0.27, -0.026], [0.292, -0.028]]),
      96,
    ),
    magnet: new THREE.CylinderGeometry(0.1, 0.11, 0.05, 48),
    coil: new THREE.TorusGeometry(0.078, 0.012, 12, 64),
    frame: new THREE.TorusGeometry(0.292, 0.012, 12, 112),
    spoke: new THREE.BoxGeometry(0.19, 0.012, 0.022),

    // ── Electronics ─────────────────────────────────────────
    pcb: new THREE.CylinderGeometry(0.31, 0.31, 0.014, 72),
    chip: new THREE.BoxGeometry(0.1, 0.014, 0.1),
    chipSmall: new THREE.BoxGeometry(0.04, 0.01, 0.025),
    contactRing: new THREE.TorusGeometry(0.285, 0.004, 8, 96),
    battery: new THREE.BoxGeometry(0.4, 0.045, 0.25, 1, 1, 1),
    batteryLabel: new THREE.BoxGeometry(0.24, 0.047, 0.02),
  }
  g.cone.computeVertexNormals()
  return g
}

export type Geometries = ReturnType<typeof createGeometries>

export function disposeGeometries(g: Geometries) {
  Object.values(g).forEach((x) => x.dispose())
}
