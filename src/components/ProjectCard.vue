<template>
  <!--
    ProjectCard.vue — 暖中性毛玻璃项目卡片
    核心视觉：glass-card (rounded-2xl + blur(16px)) + 克制赤陶橙高亮 + 轻浮 hover
  -->
  <article
    ref="cardRef"
    v-ambient-glow
    class="glass-card group relative cursor-pointer select-none overflow-hidden rounded-2xl"
    @click="$emit('open', project)"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
  >
    <!-- ── 封面区 ─────────────────────────────────────────────────── -->
    <div class="relative aspect-[16/9] overflow-hidden border-b" style="border-color: var(--border-glass);">
      <!-- cover → gallery fallback → 柔和色块兜底 -->
      <img
        v-if="!bothFailed"
        :src="coverSrc"
        :alt="project.title"
        class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        @error="onCoverError"
      />
      <div
        v-else
        class="w-full h-full flex items-center justify-center"
        :style="{ background: 'var(--accent-soft)' }"
      >
        <span class="font-mono text-xs font-bold uppercase tracking-widest" style="color: var(--accent);">
          {{ project.tags[0] ?? 'PROJECT' }}
        </span>
      </div>

      <!-- Featured status pill -->
      <span
        v-if="project.featured"
        class="glass-pill active absolute top-3 left-3 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider uppercase"
      >
        <span class="w-1.5 h-1.5 rounded-full" style="background: var(--accent);"></span>
        FEATURED
      </span>

      <!-- Optional location badge -->
      <span
        v-if="project.location?.name"
        class="glass-pill absolute bottom-3 right-3 px-2.5 py-0.5 font-mono text-[10px] tracking-wide"
      >
        {{ project.location.name }}
      </span>
    </div>

    <!-- ── 卡片主体 ────────────────────────────────────────────────── -->
    <div class="p-5">
      <!-- Tags -->
      <div class="flex flex-wrap gap-1.5 mb-3">
        <span
          v-for="tag in project.tags"
          :key="tag"
          class="glass-pill px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide"
        >{{ tag }}</span>
      </div>

      <!-- 标题 / 副标题 -->
      <h3 class="font-display font-bold text-lg leading-snug mb-1 line-clamp-2 transition-colors group-hover:text-accent" style="color: var(--text-primary);">
        {{ project.title }}
      </h3>
      <p class="font-mono text-xs mb-3 tracking-wide" style="color: var(--text-muted);">
        {{ project.subtitle }}
      </p>

      <!-- 描述 -->
      <p class="text-sm leading-relaxed line-clamp-3 mb-5" style="color: var(--text-secondary);">
        {{ project.description }}
      </p>

      <!-- Footer -->
      <div class="flex items-center justify-between border-t pt-3" style="border-color: var(--border-glass);">
        <span class="font-mono text-xs tabular-nums" style="color: var(--text-muted);">{{ project.date }}</span>

        <span
          class="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm transition-all duration-200
                 group-hover:translate-x-0.5"
          style="background: var(--accent-soft); color: var(--accent); border: 1px solid var(--border-glass);"
        >→</span>
      </div>
    </div>

    <!-- ── SVG hover 角括号装饰（保留 ref 兼容 GSAP 逻辑） ──────────────── -->
    <svg
      ref="svgDecor"
      class="pointer-events-none absolute inset-0 w-full h-full opacity-0 overflow-visible"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <polyline
        ref="lineTL"
        points="0,24 0,0 24,0"
        stroke="var(--accent)"
        stroke-width="2"
        fill="none"
        stroke-linecap="round"
      />
      <polyline
        ref="lineBR"
        :points="`${W},${H - 24} ${W},${H} ${W - 24},${H}`"
        stroke="var(--accent)"
        stroke-width="2"
        fill="none"
        stroke-linecap="round"
      />
    </svg>
  </article>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { gsap } from 'gsap'

import type { Project } from '@/types/project'
import { galleryFallbackRotating, coverRotateIndex, GALLERY_URLS } from '@/utils/cloudinaryFallbackPool'

const props = defineProps<{ project: Project }>()
defineEmits<{ (e: 'open', p: Project): void }>()

// ── 封面图（定时轮换） ────────────────────────────────────────────
// 构建每个项目专属的小轮换池：project.cover（若有）+ 2 张 gallery 图
// 随 coverRotateIndex 定时切换，实现刷新/每 8s 轮换效果
const rotatePool = computed<string[]>(() => {
  const hash = Array.from(props.project.id).reduce((a: number, c: string) => a + c.charCodeAt(0), 0)
  // 从 gallery 取 2 张与本项目 id 相关的图（不同偏移量，避免重复）
  const g1 = GALLERY_URLS[(hash) % GALLERY_URLS.length]
  const g2 = GALLERY_URLS[(hash + 7) % GALLERY_URLS.length]
  const g3 = GALLERY_URLS[(hash + 17) % GALLERY_URLS.length]
  const pool: string[] = []
  if (props.project.cover) pool.push(props.project.cover)
  pool.push(g1, g2, g3)
  return pool
})

const imgError = ref(false)
const imgSrc = computed(() => {
  const pool = rotatePool.value
  // coverRotateIndex 驱动轮换；imgError 时跳过当前图
  const base = Array.from(props.project.id).reduce((a: number, c: string) => a + c.charCodeAt(0), 0)
  const idx = (base + coverRotateIndex.value) % pool.length
  return pool[idx]
})

// imgError 时强制到下一张
const coverSrc = computed(() => {
  if (!imgError.value) return imgSrc.value
  const pool = rotatePool.value
  const base = Array.from(props.project.id).reduce((a: number, c: string) => a + c.charCodeAt(0), 0)
  // 跳过当前失败的图
  const failedIdx = (base + coverRotateIndex.value) % pool.length
  return pool[(failedIdx + 1) % pool.length]
})
const bothFailed = ref(false)

function onCoverError() {
  if (!imgError.value) {
    imgError.value = true
  } else {
    bothFailed.value = true
  }
}

// 轮换时重置 error 状态（新图可能有效）
computed(() => coverRotateIndex.value) // 追踪依赖
import { watch } from 'vue'
watch(coverRotateIndex, () => {
  imgError.value = false
  bothFailed.value = false
})

// ── 尺寸（用于 SVG 角括号坐标） ──────────────────────────────────
const W = ref(0)
const H = ref(0)
const cardRef  = ref<HTMLElement | null>(null)
const svgDecor = ref<SVGElement | null>(null)
const lineTL   = ref<SVGPolylineElement | null>(null)
const lineBR   = ref<SVGPolylineElement | null>(null)

onMounted(() => {
  if (!cardRef.value) return
  const ro = new ResizeObserver(entries => {
    const { width, height } = entries[0].contentRect
    W.value = width
    H.value = height
  })
  ro.observe(cardRef.value)
})

// ── 颜色映射 ─────────────────────────────────────────────────────
const TAG_COLORS: Record<string, string> = {
  'Web3':                '#C084FC', // 孟菲斯紫
  'AI':                  '#60A5FA', // 电光蓝
  'Game Teardown':       '#FCD34D', // 明黄
  'Data & Biz Analysis': '#34D399', // 薄荷绿
  'Operations':          '#F87171', // 珊瑚粉
  'AIGC':                '#FB7185', // 玫瑰粉
  'WebGL2':              '#FFD600', // 孟菲斯亮黄 — Chaldeas 主色
  'FSR/CAS':             '#00E676', // 超分亮绿 — 与控制台色系对齐
  'Ray Marching':        '#FF6B35', // 工业橙红 — 光线步进能量色
}

function tagColor(tag: string) {
  return TAG_COLORS[tag] ?? '#FAF8F5'
}

const accentColor = computed(
  () => TAG_COLORS[props.project.tags[0]] ?? '#FCD34D'
)

// ── GSAP hover 动画 ──────────────────────────────────────────────
function animateLine(el: SVGPolylineElement | null) {
  if (!el) return
  const len = el.getTotalLength?.() ?? 56
  gsap.fromTo(el,
    { strokeDasharray: len, strokeDashoffset: len },
    { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' }
  )
}

function onEnter() {
  if (!svgDecor.value) return
  gsap.to(svgDecor.value, { opacity: 1, duration: 0.1 })
  animateLine(lineTL.value)
  animateLine(lineBR.value)
}

function onLeave() {
  if (!svgDecor.value) return
  gsap.to(svgDecor.value, { opacity: 0, duration: 0.2 })
}
</script>
