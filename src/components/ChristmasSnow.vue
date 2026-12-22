<template>
  <canvas
    ref="canvasRef"
    class="christmas-snow-canvas"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useTheme } from '@/composables/useTheme'

interface Snowflake {
  x: number
  y: number
  size: number
  speedY: number
  driftAmp: number
  driftFreq: number
  phase: number
  rotation: number
  rotSpeed: number
  isCrystal: boolean
  tone: 0 | 1 | 2
  opacity: number
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
const { isDark } = useTheme()

let ctx: CanvasRenderingContext2D | null = null
let rafId: number | null = null
let lastTime = 0
let width = 0
let height = 0
let dpr = 1
let flakes: Snowflake[] = []
let prefersReducedMotion = false
let motionMedia: MediaQueryList | null = null

const LIGHT_TONES: [string, string, string] = [
  'rgba(110, 148, 158, ', // cool frost slate (visible on snow-white canvas)
  'rgba(30, 107, 82, ',   // subtle pine silver
  'rgba(198, 151, 73, ',  // warm champagne glint
]

const DARK_TONES: [string, string, string] = [
  'rgba(243, 245, 242, ', // snow ivory
  'rgba(186, 214, 210, ', // frost silver
  'rgba(229, 184, 91, ',  // starlight champagne
]

function targetCount(vw: number): number {
  return vw <= 640 ? 24 : 46
}

function makeFlake(randomY: boolean): Snowflake {
  const isCrystal = Math.random() < 0.28
  const r = Math.random()
  const tone: 0 | 1 | 2 = r < 0.62 ? 0 : r < 0.84 ? 1 : 2
  return {
    x: Math.random() * Math.max(width, 1),
    y: randomY ? Math.random() * Math.max(height, 1) : -12 - Math.random() * 40,
    size: isCrystal ? 3.2 + Math.random() * 3.8 : 1.4 + Math.random() * 2.4,
    speedY: isCrystal ? 18 + Math.random() * 20 : 14 + Math.random() * 28,
    driftAmp: 10 + Math.random() * 20,
    driftFreq: 0.4 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI,
    rotSpeed: (Math.random() - 0.5) * 0.6,
    isCrystal,
    tone,
    opacity: isCrystal ? 0.34 + Math.random() * 0.32 : 0.28 + Math.random() * 0.38,
  }
}

function seedFlakes() {
  const count = targetCount(width)
  flakes = Array.from({ length: count }, () => makeFlake(true))
}

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return
  width = window.innerWidth
  height = window.innerHeight
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  const desired = targetCount(width)
  if (flakes.length === 0) {
    seedFlakes()
  } else if (flakes.length < desired) {
    while (flakes.length < desired) flakes.push(makeFlake(true))
  } else if (flakes.length > desired) {
    flakes.length = desired
  }
  if (prefersReducedMotion) {
    renderStaticFrame()
  }
}

function drawCrystal(c: CanvasRenderingContext2D, r: number, color: string) {
  c.strokeStyle = color
  c.lineWidth = Math.max(0.75, r * 0.14)
  c.lineCap = 'round'
  c.beginPath()
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    c.moveTo(0, 0)
    c.lineTo(cos * r, sin * r)
    // tiny Nordic side ticks
    const tickBase = r * 0.58
    const tickLen = r * 0.28
    const bx = cos * tickBase
    const by = sin * tickBase
    c.moveTo(bx, by)
    c.lineTo(bx + Math.cos(angle + 0.58) * tickLen, by + Math.sin(angle + 0.58) * tickLen)
    c.moveTo(bx, by)
    c.lineTo(bx + Math.cos(angle - 0.58) * tickLen, by + Math.sin(angle - 0.58) * tickLen)
  }
  c.stroke()
}

function drawFlakes(elapsedSec: number) {
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)
  const palette = isDark.value ? DARK_TONES : LIGHT_TONES
  const alphaBoost = isDark.value ? 1 : 0.78

  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i]
    const drawX = f.x + Math.sin(elapsedSec * f.driftFreq + f.phase) * f.driftAmp
    const alpha = Math.min(0.85, f.opacity * alphaBoost)
    const color = `${palette[f.tone]}${alpha.toFixed(3)})`

    if (f.isCrystal) {
      ctx.save()
      ctx.translate(drawX, f.y)
      ctx.rotate(f.rotation)
      drawCrystal(ctx, f.size, color)
      ctx.restore()
    } else {
      ctx.beginPath()
      ctx.arc(drawX, f.y, f.size, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
    }
  }
}

function renderStaticFrame() {
  if (!ctx) return
  drawFlakes(0)
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function tick(now: number) {
  if (prefersReducedMotion || document.hidden) {
    rafId = null
    return
  }
  const dt = lastTime > 0 ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60
  lastTime = now
  const elapsedSec = now / 1000

  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i]
    f.y += f.speedY * dt
    if (f.isCrystal) {
      f.rotation += f.rotSpeed * dt
    }
    if (f.y > height + 18) {
      flakes[i] = makeFlake(false)
    }
  }

  drawFlakes(elapsedSec)
  rafId = requestAnimationFrame(tick)
}

function startLoop() {
  if (prefersReducedMotion || document.hidden || rafId !== null) return
  lastTime = performance.now()
  rafId = requestAnimationFrame(tick)
}

function handleVisibility() {
  if (document.hidden) {
    stopLoop()
  } else if (!prefersReducedMotion) {
    startLoop()
  }
}

function handleMotionChange(e: MediaQueryListEvent) {
  prefersReducedMotion = e.matches
  if (prefersReducedMotion) {
    stopLoop()
    renderStaticFrame()
  } else {
    startLoop()
  }
}

onMounted(() => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    prefersReducedMotion = motionMedia.matches
    motionMedia.addEventListener?.('change', handleMotionChange)
  }
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
  document.addEventListener('visibilitychange', handleVisibility)

  if (prefersReducedMotion) {
    renderStaticFrame()
  } else {
    startLoop()
  }
})

onUnmounted(() => {
  stopLoop()
  window.removeEventListener('resize', resizeCanvas)
  document.removeEventListener('visibilitychange', handleVisibility)
  motionMedia?.removeEventListener?.('change', handleMotionChange)
})
</script>

<style scoped>
.christmas-snow-canvas {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 30;
}
</style>
