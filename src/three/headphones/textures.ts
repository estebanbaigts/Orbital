import * as THREE from 'three'

/** Procedural textures — zero network cost, generated once at startup. */
function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

function rand(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

/** Brushed-metal roughness map: long horizontal streaks around a mid grey. */
export function brushedRoughness() {
  const [c, g] = canvas(512, 512)
  const r = rand(7)
  g.fillStyle = '#8a8a8a'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 2600; i++) {
    const y = r() * 512
    const v = 100 + r() * 70
    g.strokeStyle = `rgba(${v},${v},${v},${0.15 + r() * 0.35})`
    g.lineWidth = r() * 1.4 + 0.2
    g.beginPath()
    const x = r() * 512
    g.moveTo(x - 300, y)
    g.lineTo(x + 300, y + (r() - 0.5) * 2)
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.NoColorSpace
  return t
}

/** Fine grain bump for protein leather cushions. */
export function leatherBump() {
  const [c, g] = canvas(256, 256)
  const r = rand(21)
  const img = g.createImageData(256, 256)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 110 + r() * 50
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  g.globalAlpha = 0.25
  for (let i = 0; i < 900; i++) {
    g.fillStyle = r() > 0.5 ? '#000' : '#fff'
    g.beginPath()
    g.arc(r() * 256, r() * 256, r() * 2.2, 0, Math.PI * 2)
    g.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(6, 2)
  t.colorSpace = THREE.NoColorSpace
  return t
}

/** Acoustic mesh: hexagonal micro-perforation pattern. */
export function acousticMesh() {
  const [c, g] = canvas(512, 512)
  g.fillStyle = '#0e0e10'
  g.fillRect(0, 0, 512, 512)
  g.fillStyle = '#020203'
  const step = 9
  for (let y = 0; y < 512 + step; y += step * 0.866) {
    const row = Math.round(y / (step * 0.866))
    for (let x = 0; x < 512 + step; x += step) {
      g.beginPath()
      g.arc(x + (row % 2) * step * 0.5, y, 2.7, 0, Math.PI * 2)
      g.fill()
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** PCB: dark solder mask with gold traces. */
export function pcbTexture() {
  const [c, g] = canvas(512, 512)
  const r = rand(3)
  g.fillStyle = '#0b1611'
  g.fillRect(0, 0, 512, 512)
  g.strokeStyle = '#b8924a'
  g.lineCap = 'round'
  for (let i = 0; i < 70; i++) {
    g.lineWidth = r() > 0.8 ? 3 : 1.4
    g.globalAlpha = 0.5 + r() * 0.5
    let x = r() * 512
    let y = r() * 512
    g.beginPath()
    g.moveTo(x, y)
    for (let k = 0; k < 4; k++) {
      if (r() > 0.5) x += (r() - 0.5) * 220
      else y += (r() - 0.5) * 220
      g.lineTo(x, y)
    }
    g.stroke()
    g.fillStyle = '#d6b26a'
    g.beginPath()
    g.arc(x, y, 3.5, 0, Math.PI * 2)
    g.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
