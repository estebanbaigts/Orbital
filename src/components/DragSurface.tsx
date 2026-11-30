import { useRef, type ReactNode } from 'react'
import { drag } from '../state/rig'

/**
 * Custom product controls. Horizontal drag spins the headphones with inertia,
 * vertical drag tilts slightly. `touch-action: pan-y` keeps vertical page scroll
 * on touch devices while horizontal swipes rotate the product.
 */
export function DragSurface({ className = '', children }: { className?: string; children?: ReactNode }) {
  const last = useRef({ x: 0, y: 0, t: 0 })
  const id = useRef<number | null>(null)
  return (
    <div
      className={`drag-surface ${className}`}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button, a')) return
        id.current = e.pointerId
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        drag.active = true
        drag.velocity = 0
        last.current = { x: e.clientX, y: e.clientY, t: performance.now() }
        document.body.classList.add('is-dragging')
      }}
      onPointerMove={(e) => {
        if (id.current !== e.pointerId) return
        const dx = e.clientX - last.current.x
        const dy = e.clientY - last.current.y
        const k = 5.5 / window.innerWidth
        drag.yaw += dx * k
        drag.pitch = Math.max(-0.35, Math.min(0.35, drag.pitch + dy * k * 0.5))
        drag.velocity = dx * k * 0.6
        last.current = { x: e.clientX, y: e.clientY, t: performance.now() }
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      {children}
    </div>
  )
  function end(e: React.PointerEvent) {
    if (id.current !== e.pointerId) return
    id.current = null
    drag.active = false
    document.body.classList.remove('is-dragging')
  }
}
