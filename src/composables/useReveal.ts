// src/composables/useReveal.ts
// Lightweight IntersectionObserver staggered reveal & pointer-following ambient glow directives.
import type { Directive } from 'vue'

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

let sharedObserver: IntersectionObserver | null = null

function getRevealObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed')
            sharedObserver?.unobserve(entry.target)
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -24px 0px',
      }
    )
  }
  return sharedObserver
}

/**
 * Vue directive: v-reveal or v-reveal="delayMs" (e.g. v-reveal="idx * 50")
 * Applies restrained 12px translateY + opacity entrance once when entering viewport.
 */
export const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    const rawDelay = typeof binding.value === 'number' ? binding.value : 0
    const clampedDelay = Math.max(0, Math.min(rawDelay, 480))
    el.style.setProperty('--reveal-delay', `${clampedDelay}ms`)
    el.classList.add('reveal-item')

    if (prefersReducedMotion()) {
      el.classList.add('is-revealed')
      return
    }

    const observer = getRevealObserver()
    if (!observer) {
      el.classList.add('is-revealed')
      return
    }
    observer.observe(el)
  },
  unmounted(el) {
    sharedObserver?.unobserve(el)
  },
}

const glowHandlers = new WeakMap<HTMLElement, (e: PointerEvent) => void>()

/**
 * Vue directive: v-ambient-glow
 * Updates --glow-x and --glow-y CSS variables on pointermove for GPU-composited radial glow.
 */
export const vAmbientGlow: Directive<HTMLElement> = {
  mounted(el) {
    el.classList.add('ambient-glow')
    if (prefersReducedMotion()) return

    const handler = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--glow-x', `${e.clientX - rect.left}px`)
      el.style.setProperty('--glow-y', `${e.clientY - rect.top}px`)
    }
    glowHandlers.set(el, handler)
    el.addEventListener('pointermove', handler, { passive: true })
  },
  unmounted(el) {
    const handler = glowHandlers.get(el)
    if (handler) {
      el.removeEventListener('pointermove', handler)
      glowHandlers.delete(el)
    }
  },
}
