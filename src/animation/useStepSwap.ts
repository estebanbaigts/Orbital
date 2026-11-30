import { useEffect, type RefObject } from 'react'
import { gsap } from 'gsap'

/**
 * Text choreography primitive. Children marked [data-step="n"] become visible
 * when `step === n`; their `.reveal` descendants rise in with a staggered,
 * blurred-to-sharp entrance and leave upward.
 */
export function useStepSwap(scope: RefObject<HTMLElement>, step: number, opts: { delay?: number; stagger?: number } = {}) {
  useEffect(() => {
    const root = scope.current
    if (!root) return
    const groups = root.querySelectorAll<HTMLElement>('[data-step]')
    groups.forEach((el) => {
      const on = Number(el.dataset.step) === step
      const kids = el.querySelectorAll<HTMLElement>('.reveal')
      gsap.killTweensOf(kids)
      if (on) {
        el.classList.add('is-on')
        gsap.fromTo(
          kids,
          { y: 26, opacity: 0, filter: 'blur(8px)' },
          { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, stagger: opts.stagger ?? 0.07, ease: 'expo.out', delay: opts.delay ?? 0.12, clearProps: 'filter' },
        )
      } else if (el.classList.contains('is-on')) {
        gsap.to(kids, {
          y: -14,
          opacity: 0,
          duration: 0.45,
          stagger: 0.025,
          ease: 'power2.in',
          onComplete: () => el.classList.remove('is-on'),
        })
      }
    })
  }, [scope, step, opts.delay, opts.stagger])
}
