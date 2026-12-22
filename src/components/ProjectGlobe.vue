<template>
  <div ref="wrapRef" class="relative w-full max-w-[380px] mx-auto aspect-square select-none">
    <!-- WebGL COBE Canvas -->
    <canvas
      ref="canvasRef"
      class="w-full h-full cursor-grab active:cursor-grabbing touch-none block"
      :style="{ opacity: ready ? 1 : 0, transition: 'opacity 0.5s ease' }"
      aria-label="Interactive global project footprint globe"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    />

    <!-- Floating Glassmorphism Focus Pill -->
    <Transition name="pill-fade">
      <div
        v-if="focusedMarker"
        class="glass-pill active pointer-events-none absolute top-3 left-3 px-3 py-1 font-mono text-[11px] font-semibold tracking-wide"
      >
        <span class="w-1.5 h-1.5 rounded-full animate-pulse" style="background: var(--accent);"></span>
        <span>{{ focusedMarker.name }}</span>
        <span class="opacity-70 tabular-nums">· {{ focusedMarker.count }}</span>
      </div>
      <div
        v-else-if="markers.length > 0"
        class="glass-pill pointer-events-none absolute top-3 left-3 px-3 py-1 font-mono text-[10px] tracking-wider uppercase"
        style="color: var(--text-muted);"
      >
        <span class="w-1.5 h-1.5 rounded-full" style="background: var(--status-green);"></span>
        <span class="tabular-nums">{{ markers.length }} NODES</span>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import createGlobe from 'cobe'

export interface GlobeMarkerInput {
  name: string
  lat: number
  lng: number
  count: number
}

const props = defineProps<{
  markers: GlobeMarkerInput[]
  focusedCity: string | null
}>()

const wrapRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
const isDark = ref(false)
const isChristmas = ref(false)

// Default orientation: East Asia (Shenzhen / HK / Shanghai / Tokyo)
const DEFAULT_PHI = 2.88
const DEFAULT_THETA = 0.42

// Physical rotation & drag constants (frame-rate independent via deltaTime)
// In cobe's coordinate system, increasing phi moves front-face continents left-to-right (West -> East)
const AUTO_ROTATE_SPEED = 0.18 // rad/s (~35s per revolution)
const MAX_THETA = 1.15 // rad (~66 deg) to prevent polar flip
const DAMPING_RATE = 5.5 // exponential damping constant: Math.exp(-5.5 * dt)
const VELOCITY_EPSILON = 0.01 // rad/s threshold to settle velocity to zero
const AUTO_BLEND_THRESHOLD = 0.25 // rad/s below which natural auto-rotation blends smoothly back in
const MAX_ANGULAR_VELOCITY = 10 // rad/s cap for rapid flicks

let currentPhi = DEFAULT_PHI
let currentTheta = DEFAULT_THETA
let focusTarget: { phi: number; theta: number } | null = null

// Dual-axis pointer drag & angular momentum state
let activePointerId: number | null = null
let lastPointerX = 0
let lastPointerY = 0
let lastPointerMoveTime = 0
let velPhi = 0
let velTheta = 0

let globe: ReturnType<typeof createGlobe> | null = null
let rafId: number | null = null
let lastFrameTime = 0
let resizeObserver: ResizeObserver | null = null
let themeObserver: MutationObserver | null = null
let currentSize = 320

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val))
}

const focusedMarker = computed(() => {
  if (!props.focusedCity) return null
  return props.markers.find((m) => m.name === props.focusedCity) ?? null
})

function computeFocusAngles(lat: number, lng: number) {
  return {
    phi: Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2),
    theta: clamp((lat * Math.PI) / 180, -MAX_THETA, MAX_THETA),
  }
}

function buildCobeMarkers() {
  const hasFocus = Boolean(props.focusedCity)
  const list: Array<{ location: [number, number]; size: number }> = []
  for (const m of props.markers) {
    if (!Number.isFinite(m.lat) || !Number.isFinite(m.lng)) continue
    let size = 0.065
    if (hasFocus) {
      size = m.name === props.focusedCity ? 0.09 : 0.045
    }
    list.push({
      location: [m.lat, m.lng],
      size,
    })
  }
  return list
}

function syncFocusTarget() {
  const fm = focusedMarker.value
  if (fm && Number.isFinite(fm.lat) && Number.isFinite(fm.lng)) {
    focusTarget = computeFocusAngles(fm.lat, fm.lng)
    velPhi = 0
    velTheta = 0
  } else {
    focusTarget = null
  }
}

function readTheme(): boolean {
  if (typeof document === 'undefined') return false
  return document.documentElement.classList.contains('dark')
}

function readChristmas(): boolean {
  if (typeof document === 'undefined') return false
  return document.documentElement.getAttribute('data-theme') === 'christmas'
}

function getThemeOptions(dark: boolean, christmas: boolean) {
  if (christmas) {
    if (dark) {
      return {
        dark: 1,
        diffuse: 1.35,
        mapBrightness: 6.2,
        baseColor: [0.10, 0.17, 0.15] as [number, number, number],
        markerColor: [0.90, 0.72, 0.36] as [number, number, number], // Champagne Gold #E5B85B
        glowColor: [0.16, 0.32, 0.26] as [number, number, number],
      }
    }
    return {
      dark: 0,
      diffuse: 1.25,
      mapBrightness: 1.9,
      baseColor: [0.94, 0.96, 0.95] as [number, number, number],
      markerColor: [0.78, 0.24, 0.23] as [number, number, number], // Holly Red #C83E3B
      glowColor: [0.96, 0.92, 0.84] as [number, number, number],
    }
  }
  return {
    dark: dark ? 1 : 0,
    diffuse: dark ? 1.3 : 1.2,
    mapBrightness: dark ? 6 : 1.8,
    baseColor: (dark ? [0.16, 0.16, 0.15] : [0.96, 0.95, 0.93]) as [number, number, number],
    markerColor: [0.85, 0.47, 0.34] as [number, number, number], // Warm Terracotta #D97757
    glowColor: (dark ? [0.35, 0.2, 0.16] : [0.98, 0.96, 0.94]) as [number, number, number],
  }
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function destroyGlobe() {
  stopLoop()
  if (globe) {
    globe.destroy()
    globe = null
  }
}

function tick(now: number) {
  if (!globe) {
    rafId = null
    return
  }

  const dt = lastFrameTime > 0 ? Math.min((now - lastFrameTime) / 1000, 0.05) : 1 / 60
  lastFrameTime = now

  if (activePointerId !== null) {
    // If user holds pointer still before releasing, decay stored fling velocity
    if (now - lastPointerMoveTime > 45) {
      const holdDecay = Math.exp(-12 * dt)
      velPhi *= holdDecay
      velTheta *= holdDecay
    }
  } else if (focusTarget !== null) {
    // Shortest-arc frame-rate-independent interpolation to focused city
    const alpha = 1 - Math.exp(-6.5 * dt)
    const deltaPhi =
      ((focusTarget.phi - currentPhi + Math.PI * 3) % (Math.PI * 2)) - Math.PI
    currentPhi += deltaPhi * alpha
    currentTheta = clamp(
      currentTheta + (focusTarget.theta - currentTheta) * alpha,
      -MAX_THETA,
      MAX_THETA
    )
  } else {
    // Coast with angular momentum inertia + exponential damping
    const hasInertia =
      Math.abs(velPhi) > VELOCITY_EPSILON || Math.abs(velTheta) > VELOCITY_EPSILON
    if (hasInertia) {
      currentPhi += velPhi * dt
      const nextTheta = currentTheta + velTheta * dt
      if (nextTheta > MAX_THETA || nextTheta < -MAX_THETA) {
        currentTheta = clamp(nextTheta, -MAX_THETA, MAX_THETA)
        velTheta = 0
      } else {
        currentTheta = nextTheta
      }

      const damping = Math.exp(-DAMPING_RATE * dt)
      velPhi *= damping
      velTheta *= damping

      if (Math.abs(velPhi) <= VELOCITY_EPSILON) velPhi = 0
      if (Math.abs(velTheta) <= VELOCITY_EPSILON) velTheta = 0
    }

    // Smoothly blend back into natural West-to-East Earth rotation with zero stutter
    const autoBlend = clamp(1 - Math.abs(velPhi) / AUTO_BLEND_THRESHOLD, 0, 1)
    currentPhi += AUTO_ROTATE_SPEED * autoBlend * dt
  }

  globe.update({
    phi: currentPhi,
    theta: currentTheta,
  })

  rafId = requestAnimationFrame(tick)
}

function startLoop() {
  stopLoop()
  lastFrameTime = performance.now()
  rafId = requestAnimationFrame(tick)
}

function mountGlobe() {
  if (!canvasRef.value || !wrapRef.value) return
  destroyGlobe()

  const rect = wrapRef.value.getBoundingClientRect()
  currentSize = Math.max(Math.round(rect.width), 220)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  globe = createGlobe(canvasRef.value, {
    devicePixelRatio: dpr,
    width: currentSize,
    height: currentSize,
    phi: currentPhi,
    theta: currentTheta,
    mapSamples: 16000,
    ...getThemeOptions(isDark.value, isChristmas.value),
    markers: buildCobeMarkers(),
  })

  ready.value = true
  startLoop()
}

function onPointerDown(e: PointerEvent) {
  // Immediately decouple from any active city focus animation so we never fight the user
  focusTarget = null
  activePointerId = e.pointerId
  lastPointerX = e.clientX
  lastPointerY = e.clientY
  lastPointerMoveTime = performance.now()
  velPhi = 0
  velTheta = 0
  ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  if (activePointerId === null || e.pointerId !== activePointerId) return

  const now = performance.now()
  const dx = e.clientX - lastPointerX
  const dy = e.clientY - lastPointerY
  const moveDt = Math.max((now - lastPointerMoveTime) / 1000, 0.004)

  lastPointerX = e.clientX
  lastPointerY = e.clientY
  lastPointerMoveTime = now

  // Map cursor displacement to sphere surface radians (1:1 visual tracking)
  const sensitivity = (Math.PI * 1.15) / Math.max(currentSize, 220)
  const dPhi = dx * sensitivity
  const dTheta = dy * sensitivity

  currentPhi += dPhi
  currentTheta = clamp(currentTheta + dTheta, -MAX_THETA, MAX_THETA)

  // Exponentially smoothed instantaneous angular velocity for natural release inertia
  const instVelPhi = clamp(dPhi / moveDt, -MAX_ANGULAR_VELOCITY, MAX_ANGULAR_VELOCITY)
  const instVelTheta = clamp(dTheta / moveDt, -MAX_ANGULAR_VELOCITY, MAX_ANGULAR_VELOCITY)
  velPhi = velPhi * 0.45 + instVelPhi * 0.55
  velTheta = velTheta * 0.45 + instVelTheta * 0.55
}

function onPointerUp(e: PointerEvent) {
  if (activePointerId === null || e.pointerId !== activePointerId) return
  if (performance.now() - lastPointerMoveTime > 80) {
    velPhi = 0
    velTheta = 0
  }
  activePointerId = null
  try {
    ;(e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId)
  } catch {
    // Ignore if pointer capture was already released
  }
}

watch(
  () => [props.focusedCity, props.markers],
  () => {
    syncFocusTarget()
    if (globe) {
      globe.update({ markers: buildCobeMarkers() })
    } else if (canvasRef.value && wrapRef.value) {
      mountGlobe()
    }
  },
  { deep: true }
)

onMounted(() => {
  isDark.value = readTheme()
  isChristmas.value = readChristmas()
  syncFocusTarget()
  mountGlobe()

  if (typeof ResizeObserver !== 'undefined' && wrapRef.value) {
    resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const next = Math.max(Math.round(entry.contentRect.width), 220)
      if (Math.abs(next - currentSize) >= 8) {
        currentSize = next
        if (globe) {
          globe.update({ width: currentSize, height: currentSize })
        } else {
          mountGlobe()
        }
      }
    })
    resizeObserver.observe(wrapRef.value)
  }

  if (typeof MutationObserver !== 'undefined') {
    themeObserver = new MutationObserver(() => {
      const nextDark = readTheme()
      const nextChristmas = readChristmas()
      if (nextDark !== isDark.value || nextChristmas !== isChristmas.value) {
        isDark.value = nextDark
        isChristmas.value = nextChristmas
        if (globe) {
          globe.update(getThemeOptions(isDark.value, isChristmas.value))
        } else {
          mountGlobe()
        }
      }
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    })
  }
})

onUnmounted(() => {
  destroyGlobe()
  resizeObserver?.disconnect()
  themeObserver?.disconnect()
})
</script>

<style scoped>
.pill-fade-enter-active,
.pill-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.pill-fade-enter-from,
.pill-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
