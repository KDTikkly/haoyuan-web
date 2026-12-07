<template>
  <div ref="wrapRef" class="relative w-full max-w-[380px] mx-auto aspect-square select-none">
    <!-- WebGL COBE Canvas -->
    <canvas
      ref="canvasRef"
      class="w-full h-full cursor-grab active:cursor-grabbing touch-none block"
      :style="{ opacity: ready ? 1 : 0, transition: 'opacity 0.5s ease' }"
      aria-label="Interactive global project footprint globe"
      @pointerdown="onPointerDown"
      @pointerup="onPointerUp"
      @pointerout="onPointerUp"
      @pointermove="onPointerMove"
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

// Default orientation: East Asia (Shenzhen / HK / Shanghai / Tokyo), gently rotating toward UAE & Oxford
const DEFAULT_PHI = 2.88
const DEFAULT_THETA = 0.42

let currentPhi = DEFAULT_PHI
let currentTheta = DEFAULT_THETA
let targetPhi: number | null = null
let targetTheta: number | null = null

// Pointer drag & inertia state
let pointerInteracting: number | null = null
let pointerInteractionMovement = 0
let dragVelocity = 0

let globe: ReturnType<typeof createGlobe> | null = null
let resizeObserver: ResizeObserver | null = null
let themeObserver: MutationObserver | null = null
let currentSize = 320

const focusedMarker = computed(() => {
  if (!props.focusedCity) return null
  return props.markers.find((m) => m.name === props.focusedCity) ?? null
})

function computeFocusAngles(lat: number, lng: number) {
  return {
    phi: Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2),
    theta: (lat * Math.PI) / 180,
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
    const { phi, theta } = computeFocusAngles(fm.lat, fm.lng)
    targetPhi = phi
    targetTheta = theta
  } else {
    targetPhi = null
    targetTheta = null
  }
}

function readTheme(): boolean {
  if (typeof document === 'undefined') return false
  return document.documentElement.classList.contains('dark')
}

function destroyGlobe() {
  if (globe) {
    globe.destroy()
    globe = null
  }
}

function mountGlobe() {
  if (!canvasRef.value || !wrapRef.value) return
  destroyGlobe()

  const rect = wrapRef.value.getBoundingClientRect()
  currentSize = Math.max(Math.round(rect.width), 220)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const dark = isDark.value

  globe = createGlobe(canvasRef.value, {
    devicePixelRatio: dpr,
    width: currentSize * dpr,
    height: currentSize * dpr,
    phi: currentPhi,
    theta: currentTheta,
    dark: dark ? 1 : 0,
    diffuse: dark ? 1.3 : 1.2,
    mapSamples: 16000,
    mapBrightness: dark ? 6 : 1.8,
    baseColor: dark ? [0.16, 0.16, 0.15] : [0.96, 0.95, 0.93],
    markerColor: [0.85, 0.47, 0.34], // Warm Terracotta #D97757
    glowColor: dark ? [0.35, 0.20, 0.16] : [0.98, 0.96, 0.94],
    markers: buildCobeMarkers(),
    onRender(state) {
      if (pointerInteracting === null) {
        if (Math.abs(dragVelocity) > 0.0005) {
          currentPhi += dragVelocity
          dragVelocity *= 0.92
        } else if (targetPhi !== null && targetTheta !== null) {
          // Shortest-arc smooth interpolation to focused city
          const deltaPhi = ((targetPhi - currentPhi + Math.PI * 3) % (Math.PI * 2)) - Math.PI
          currentPhi += deltaPhi * 0.08
          currentTheta += (targetTheta - currentTheta) * 0.08
        } else {
          // Gentle ambient rotation
          currentPhi += 0.003
          currentTheta += (DEFAULT_THETA - currentTheta) * 0.03
        }
      }

      state.phi = currentPhi + pointerInteractionMovement
      state.theta = currentTheta
      state.width = currentSize * dpr
      state.height = currentSize * dpr
    },
  })

  ready.value = true
}

function onPointerDown(e: PointerEvent) {
  pointerInteracting = e.clientX
  pointerInteractionMovement = 0
  dragVelocity = 0
  ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  if (pointerInteracting !== null) {
    const delta = e.clientX - pointerInteracting
    const nextMove = delta / 180
    dragVelocity = (nextMove - pointerInteractionMovement) * 0.6
    pointerInteractionMovement = nextMove
  }
}

function onPointerUp() {
  if (pointerInteracting !== null) {
    currentPhi += pointerInteractionMovement
    pointerInteractionMovement = 0
    pointerInteracting = null
  }
}

watch(
  () => [props.focusedCity, props.markers],
  () => {
    syncFocusTarget()
    // Re-create globe so COBE updates marker sizes (0.09 vs 0.045 anti-overlap)
    if (canvasRef.value && wrapRef.value) {
      mountGlobe()
    }
  },
  { deep: true }
)

onMounted(() => {
  isDark.value = readTheme()
  syncFocusTarget()
  mountGlobe()

  if (typeof ResizeObserver !== 'undefined' && wrapRef.value) {
    resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const next = Math.max(Math.round(entry.contentRect.width), 220)
      if (Math.abs(next - currentSize) >= 8) {
        currentSize = next
        mountGlobe()
      }
    })
    resizeObserver.observe(wrapRef.value)
  }

  if (typeof MutationObserver !== 'undefined') {
    themeObserver = new MutationObserver(() => {
      const nextDark = readTheme()
      if (nextDark !== isDark.value) {
        isDark.value = nextDark
        mountGlobe()
      }
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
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
