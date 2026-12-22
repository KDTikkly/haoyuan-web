<template>
  <!--
    MemphisGameBg.vue — AI LAB 涂鸦板容器 (v8.2)
    - 纯净浅色画板背景，无黑色混色
    - 集成 CanvasBoard（Apple 级画笔引擎）
    - 集成 PhysicsCharm（ZZZ 弹力绳挂饰）
    - 左侧 TOOL TERMINAL：画笔选择 + 粗细/透明度滑块
    - 右侧 RECOGNITION STREAM：AI 视觉终端 + 模型切换
    - 左下角浮动控制区：DRAW 入口 / ANALYZE + CLEAR
    - Memphis & Brutalist 风格：3px 黑边 + 4px 硬阴影
  -->
  <div
    class="draw-bg-wrap"
    :class="{ 'draw-mode': isDrawMode }"
    aria-hidden="true"
  >
    <!-- ═══ CanvasBoard 画板引擎 ═══ -->
    <CanvasBoard
      ref="boardRef"
      :is-active="isDrawMode"
      :tool="currentTool"
      :stroke-width="strokeWidth"
      :stroke-opacity="strokeOpacity"
      :stroke-color="strokeColor"
      @stroke="onStroke"
    />

    <!-- ═══ PhysicsCharm — ZZZ 弹力绳挂饰（常驻组件，v-show 内部控制，isDrawing 控制物理入场）═══ -->
    <PhysicsCharm :is-active="isDrawMode" :is-drawing="isDrawMode" />

    <!-- ═══ 左侧 TOOL TERMINAL — 画笔工具栏 ═══ -->
    <Transition name="panel-slide">
      <div
        v-if="isDrawMode"
        class="tool-terminal"
        :class="{ 'tool-terminal--collapsed': toolPanelCollapsed, 'is-christmas': isChristmas }"
        aria-label="Tool Terminal"
      >

        <!-- 终端标题（可点击折叠整体面板） -->
        <div
          class="terminal-header terminal-header--clickable"
          @click="toolPanelCollapsed = !toolPanelCollapsed"
          :title="toolPanelCollapsed ? 'Expand tools' : 'Collapse tools'"
          role="button"
          :aria-expanded="!toolPanelCollapsed"
          aria-controls="tool-panel-body"
        >
          <span class="terminal-chip" aria-hidden="true">{{ isChristmas ? '❄' : '⌘' }}</span>
          <span class="font-mono text-[10px] font-bold text-ink/40 uppercase tracking-[0.2em] flex-1">{{ t('draw.tool_terminal') }}</span>
          <!-- 折叠指示器：展开时显示当前工具图标，折叠时显示 ▸ -->
          <span class="terminal-collapse-indicator" aria-hidden="true">
            <span v-if="toolPanelCollapsed" class="terminal-current-icon">{{ visibleTools.find(tool => tool.id === currentTool)?.icon }}</span>
            <span class="terminal-chevron" :class="{ 'terminal-chevron--collapsed': toolPanelCollapsed }">▾</span>
          </span>
        </div>

        <!-- 可折叠主体 -->
        <transition name="tool-panel-fold">
          <div v-show="!toolPanelCollapsed" id="tool-panel-body" class="tool-panel-body">

            <!-- 画笔工具按钮组 -->
            <div class="tool-grid">
              <button
                v-for="tool in visibleTools"
                :key="tool.id"
                class="tool-btn"
                :class="{ 'tool-btn--active': currentTool === tool.id }"
                @click="currentTool = tool.id"
                :aria-label="t(tool.nameKey)"
                :title="t(tool.nameKey)"
              >
                <span class="tool-icon" aria-hidden="true">{{ tool.icon }}</span>
                <span class="tool-label">{{ t(tool.nameKey) }}</span>
              </button>
            </div>

            <!-- ── 调色板 ── -->
            <div class="palette-section">
              <!-- 标题行（纯信息，不可折叠） -->
              <div class="palette-header">
                <span class="font-mono text-[10px] text-ink/40 uppercase tracking-widest">
                  {{ isChristmas ? `❄ ${t('draw.palette_christmas')}` : 'COLOR' }}
                </span>
                <!-- 当前色预览 + hex 值 -->
                <div class="palette-color-info">
                  <span
                    class="color-preview"
                    :style="{ background: strokeColor, border: strokeColor === '#FAF8F5' || strokeColor === '#F6F8F7' ? '2px solid var(--border-glass-hover)' : '2px solid ' + strokeColor }"
                  ></span>
                  <span class="color-hex-label">{{ strokeColor.toUpperCase() }}</span>
                </div>
              </div>

              <!-- 色块网格 -->
              <div class="color-swatches">
                <button
                  v-for="c in activePalette"
                  :key="c.hex"
                  class="swatch-btn"
                  :class="{ 'swatch-btn--active': strokeColor === c.hex }"
                  :style="{ background: c.hex, borderColor: c.hex === '#FAF8F5' || c.hex === '#F6F8F7' ? 'var(--border-glass-hover)' : c.hex }"
                  :title="c.name"
                  :aria-label="c.name"
                  @click="strokeColor = c.hex"
                ></button>
              </div>

              <!-- 自由取色器 -->
              <label class="free-color-label" title="Custom Color" aria-label="自定义颜色">
                <span class="font-mono text-[9px] text-ink/40 uppercase tracking-widest">CUSTOM</span>
                <div class="free-color-btn-wrap">
                  <input
                    type="color"
                    :value="strokeColor"
                    @input="onFreeColorInput"
                    class="color-picker-input"
                    aria-label="Custom Color"
                  />
                  <span class="color-picker-icon" :style="{ background: strokeColor }">✦</span>
                </div>
              </label>
            </div>

            <!-- 粗细滑块 -->
            <div class="slider-group">
              <div class="slider-label">
                <span class="font-mono text-[10px] text-ink/50 uppercase tracking-widest">{{ t('draw.stroke_width') }}</span>
                <span class="slider-val">{{ strokeWidth }}</span>
              </div>
              <div class="slider-track-wrap">
                <input
                  v-model.number="strokeWidth"
                  type="range"
                  min="1"
                  max="24"
                  step="0.5"
                  class="slider-input"
                  aria-label="Stroke Width"
                />
                <div class="slider-fill" :style="{ width: ((strokeWidth - 1) / 23 * 100) + '%', background: strokeColor === '#FAF8F5' ? '#1A1A1A' : strokeColor }"></div>
              </div>
            </div>

            <!-- 透明度滑块 -->
            <div class="slider-group">
              <div class="slider-label">
                <span class="font-mono text-[10px] text-ink/50 uppercase tracking-widest">{{ t('draw.stroke_opacity') }}</span>
                <span class="slider-val">{{ Math.round(strokeOpacity * 100) }}%</span>
              </div>
              <div class="slider-track-wrap">
                <input
                  v-model.number="strokeOpacity"
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  class="slider-input"
                  aria-label="Stroke Opacity"
                />
                <div class="slider-fill slider-fill--opacity" :style="{ width: (strokeOpacity * 100) + '%' }"></div>
              </div>
            </div>

            <!-- STROKES 计分板 -->
            <div class="strokes-board">
              <span class="strokes-label">STROKES</span>
              <span class="strokes-val" :style="{ color: stripeColor }">{{ strokesCount }}</span>
            </div>

          </div>
        </transition>

        <!-- CLEAR CANVAS 按钮（独立，始终可见） -->
        <button
          class="tool-clear-btn"
          :disabled="strokesCount === 0"
          @click="clearCanvasOnly"
          aria-label="Clear Canvas"
          title="Clear Canvas"
        >
          <span aria-hidden="true">⌫</span>
          <span class="font-mono text-[8px] tracking-[0.1em] uppercase">CLEAR</span>
        </button>

      </div>
    </Transition>

    <!-- ═══ 右侧 RECOGNITION STREAM（AI 终端 + 模型选择器）═══ -->
    <Transition name="panel-slide">
      <div
        v-if="isDrawMode"
        class="recognition-stream"
        ref="recognitionStreamRef"
        :class="{ 'recognition--flash': guessFlash, 'is-christmas': isChristmas }"
      >
        <div class="stream-inner">
          <!-- 顶部色条 -->
          <div class="stream-stripe" :style="{ background: stripeColor }"></div>

          <!-- Model Switcher -->
          <div class="model-switch-row">
            <span class="stream-label">MODEL</span>
            <select
              class="model-select"
              :value="selectedVisionModel"
              @change="switchVisionModel(($event.target as HTMLSelectElement).value as AiModel)"
              aria-label="AI Model Selector"
            >
              <option
                v-for="m in modelOptions"
                :key="m.id"
                :value="m.id"
              >{{ m.label }}</option>
            </select>
          </div>
          <!-- 当前模型完整名称展示 -->
          <div class="model-name-row">
            <span class="model-name-full" :style="{ color: currentModelColor }">
              {{ currentModelLabel }}
            </span>
          </div>

          <div class="stream-divider"></div>

          <!-- STATUS -->
          <div class="stream-row">
            <span class="stream-label">STATUS</span>
            <span class="stream-val stream-val--status">{{ statusText }}</span>
          </div>

          <div class="stream-divider"></div>

          <!-- AI GUESS -->
          <div class="stream-row stream-row--guess">
            <span class="stream-label">AI GUESS</span>
            <span class="stream-val stream-val--guess">{{ aiGuess || '—' }}</span>
          </div>
        </div>
      </div>
    </Transition>
  </div>

  <!-- ═══ 左下角统一操作区（Teleport 到 body）═══ -->
  <Teleport to="body">
    <!-- 未进入画图模式：DRAW 入口 -->
    <Transition name="ctrl-swap">
      <div v-if="!isDrawMode && !isDeepOverlayOpen" class="draw-entry-wrap">
        <span class="draw-hint" aria-hidden="true">{{ isChristmas ? t('draw.hint_christmas') : t('draw.hint') }}</span>
        <button
          class="draw-entry-btn"
          :class="{ 'is-christmas': isChristmas }"
          @click="enterDrawMode"
          :aria-label="isChristmas ? t('draw.entry_label_christmas') : t('draw.entry_aria')"
        >
          <span class="btn-marquee" aria-hidden="true">
            ✎ DRAW&nbsp;&nbsp;◈&nbsp;&nbsp;✎ DRAW&nbsp;&nbsp;◈&nbsp;&nbsp;✎ DRAW&nbsp;&nbsp;◈&nbsp;&nbsp;
          </span>
          <span class="btn-label">{{ isChristmas ? t('draw.entry_label_christmas') : t('draw.entry_label') }}</span>
          <span class="btn-icon-mobile" aria-hidden="true">{{ isChristmas ? '❄' : '✎' }}</span>
        </button>
      </div>
    </Transition>

    <!-- 进入画图模式：AI ANALYZE + CLEAR -->
    <Transition name="ctrl-swap">
      <div v-if="isDrawMode && !isDeepOverlayOpen" class="draw-entry-wrap draw-entry-wrap--active">
        <span class="draw-hint draw-hint--strokes" aria-live="polite">
          <span class="hint-dot" :style="{ background: stripeColor }" aria-hidden="true"></span>
          {{ isUploading ? t('draw.analyzing') : strokesCount > 0 ? t('draw.strokes', { n: strokesCount }) : t('draw.canvas_ready') }}
        </span>
        <div class="ctrl-btn-group">
          <button
            class="ctrl-btn ctrl-btn--analyze"
            :disabled="isUploading || strokesCount === 0"
            @click="requireAdmin(analyzeDrawing)"
            :aria-label="t('draw.analyze_aria')"
          >
            <span class="ctrl-btn-icon" :class="{ 'icon--spin': isUploading }" aria-hidden="true">{{ isUploading ? '⌛' : '✦' }}</span>
            <span class="ctrl-btn-text">{{ isUploading ? t('draw.analyzing') : 'AI ANALYZE' }}</span>
          </button>
          <button class="ctrl-btn ctrl-btn--clear" @click="clearCanvas" :aria-label="t('draw.clear_aria')">
            <span class="ctrl-btn-icon" aria-hidden="true">✕</span>
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- ═══ SecurityPortal ═══ -->
  <SecurityPortal
    :visible="portalVisible"
    :pending-action="pendingAction ?? undefined"
    @unlock="onPortalUnlock"
    @cancel="portalVisible = false"
  />
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, provide, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import CanvasBoard from '@/components/CanvasBoard.vue'
import type { BrushTool } from '@/types/brush'
import { BRUSH_META } from '@/types/brush'
import PhysicsCharm from '@/components/PhysicsCharm.vue'
import SecurityPortal from '@/components/SecurityPortal.vue'
import { useAdmin } from '@/composables/useAdmin'
import { useDeepOverlay } from '@/composables/useDeepOverlay'
import { useEasterEgg2 } from '@/composables/useEasterEgg2'
import { useTheme } from '@/composables/useTheme'
import {
  analyzeImage,
  selectedVisionModel,
  switchVisionModel,
  type AiModel,
  MODEL_META,
} from '@/api/aiService'

const { t } = useI18n()
const { isChristmas, isDark } = useTheme()

// ── Admin / Portal ────────────────────────────────────────────────────────────
const { isAdmin } = useAdmin()
const { isDeepOverlayOpen } = useDeepOverlay()
const portalVisible = ref(false)
const pendingAction = ref<(() => void) | null>(null)

// ── 彩蛋 2：连续清空计数 ──────────────────────────────────────────────────────
const { triggerEasterEgg2 } = useEasterEgg2()
// 本轮是否已经画过笔（清空才有效，空白时清空不计入）
let _clearStreak = 0

function requireAdmin(action: () => void) {
  if (isAdmin.value) { action() }
  else { pendingAction.value = action; portalVisible.value = true }
}
function onPortalUnlock() {
  portalVisible.value = false
  pendingAction.value?.()
  pendingAction.value = null
}

// ── Emits ─────────────────────────────────────────────────────────────────────
const emit = defineEmits<{
  (e: 'drawMode', active: boolean): void
  (e: 'tetrisHover', active: boolean): void
}>()

// ── Board 引用 ────────────────────────────────────────────────────────────────
const boardRef = ref<InstanceType<typeof CanvasBoard> | null>(null)

// ── Recognition Stream 锚点（provide 给 PhysicsCharm）─────────────────────────
const recognitionStreamRef = ref<HTMLElement | null>(null)
// 初始锚点：导航栏底边（约 52px），x 对齐 recognition-stream 面板中心
// 面板展开后：right:20px, width:200px → center x = innerWidth - 120
// 未展开时锚在导航底，标牌挂在右上角导航栏下方，不遮挡主内容
const streamAnchor = ref({ x: window.innerWidth - 120, y: 52 })

function updateStreamAnchor() {
  const el = recognitionStreamRef.value
  if (!el) {
    // 面板未挂载：锚点贴在导航底边，标牌在右上角不侵入内容区
    streamAnchor.value = { x: window.innerWidth - 120, y: 52 }
    return
  }
  const rect = el.getBoundingClientRect()
  streamAnchor.value = { x: rect.left + rect.width / 2, y: rect.bottom }
}

provide('streamAnchor', streamAnchor)

// ── 画笔工具状态 ──────────────────────────────────────────────────────────────
const tools = Object.entries(BRUSH_META).map(([id, meta]) => ({ id: id as BrushTool, icon: meta.icon, nameKey: `draw.tool_${id}` }))
const visibleTools = computed(() =>
  isChristmas.value ? tools : tools.filter((tool) => tool.id !== 'snow')
)
const currentTool = ref<BrushTool>('pencil')
const strokeWidth = ref(4)
const strokeOpacity = ref(1)
const strokeColor = ref('#1A1A1A')

function pickDefaultStrokeColor(): string {
  if (!isChristmas.value) return '#1A1A1A'
  return isDark.value ? '#E5B85B' : '#C83E3B'
}

// ── 调色板折叠状态（已废弃，改为整体工具栏折叠）──────────────────────────────
const paletteCollapsed = ref(false)

// ── 工具栏整体折叠（手机端默认折叠）──────────────────────────────────────────
const toolPanelCollapsed = ref(window.innerWidth < 640)

// ── 设计行业常用色板 ──────────────────────────────────────────────────────────
const DESIGN_COLORS = [
  { hex: '#1A1A1A', name: 'Ink Black' },
  { hex: '#FAF8F5', name: 'Paper White' },
  { hex: '#FFD600', name: 'Memphis Yellow' },
  { hex: '#FF6B6B', name: 'Coral Red' },
  { hex: '#2979FF', name: 'Electric Blue' },
  { hex: '#00E5A0', name: 'Mint Green' },
  { hex: '#FF9800', name: 'Amber' },
  { hex: '#9C27B0', name: 'Purple' },
  { hex: '#F06292', name: 'Pink' },
  { hex: '#26C6DA', name: 'Cyan' },
  { hex: '#795548', name: 'Brown' },
  { hex: '#607D8B', name: 'Blue Grey' },
]

// ── 北欧暖冬圣诞色板（12 色）──────────────────────────────────────────────────
const CHRISTMAS_COLORS = [
  { hex: '#C83E3B', name: 'Holly Berry' },
  { hex: '#1E6B52', name: 'Nordic Spruce' },
  { hex: '#D4A548', name: 'Champagne Gold' },
  { hex: '#F6F8F7', name: 'Frost White' },
  { hex: '#7EB6C9', name: 'Glacier Blue' },
  { hex: '#8C4A32', name: 'Cinnamon' },
  { hex: '#8B2323', name: 'Velvet Cranberry' },
  { hex: '#144536', name: 'Deep Pine' },
  { hex: '#F2DCA0', name: 'Candlelight' },
  { hex: '#D97C8B', name: 'Winter Rose' },
  { hex: '#16211E', name: 'Pine Ink' },
  { hex: '#94A3B8', name: 'Silver Mist' },
]

const activePalette = computed(() =>
  isChristmas.value ? CHRISTMAS_COLORS : DESIGN_COLORS
)

function onFreeColorInput(e: Event) {
  strokeColor.value = (e.target as HTMLInputElement).value
}

// ── 模型选择器选项 ────────────────────────────────────────────────────────────
const modelOptions = (Object.entries(MODEL_META) as [AiModel, typeof MODEL_META[AiModel]][]).map(([id, meta]) => ({
  id,
  label: meta.label,
  short: meta.tag,
  color: meta.color,
}))

const currentModelLabel = computed(() => MODEL_META[selectedVisionModel.value].label)
const currentModelColor = computed(() => MODEL_META[selectedVisionModel.value].color)

// ── 画板状态 ──────────────────────────────────────────────────────────────────
const isDrawMode = ref(false)
const isUploading = ref(false)
const strokesCount = ref(0)
const aiGuess = ref('')
const statusPhase = ref<'standby' | 'drawing' | 'uploading' | 'done'>('standby')
const guessFlash = ref(false)

watch([isChristmas, isDark], ([christmas]) => {
  if (!christmas && currentTool.value === 'snow') {
    currentTool.value = 'pencil'
  }
  if (strokesCount.value === 0) {
    strokeColor.value = pickDefaultStrokeColor()
  }
})

const COLORS = ['#FFD600', '#FF6B6B', '#2979FF', '#00E5A0']
const stripeColor = computed(() => {
  if (isChristmas.value) {
    if (statusPhase.value === 'uploading') return '#C83E3B'
    if (statusPhase.value === 'done') return '#2FA37C'
    return '#D4A548'
  }
  if (statusPhase.value === 'uploading') return '#FF6B6B'
  if (statusPhase.value === 'done') return '#00E5A0'
  if (statusPhase.value === 'drawing') return '#FFD600'
  return COLORS[0]
})

const statusText = computed(() => {
  switch (statusPhase.value) {
    case 'drawing': return 'DRAWING'
    case 'uploading': return 'UPLOADING...'
    case 'done': return 'DONE'
    default: return 'STANDBY'
  }
})

function triggerGuessFlash() {
  guessFlash.value = true
  setTimeout(() => { guessFlash.value = false }, 700)
}

// ── Canvas 事件代理 ───────────────────────────────────────────────────────────
function onStroke() {
  strokesCount.value = boardRef.value?.getStrokeCount() ?? 0
  statusPhase.value = 'drawing'
}

// ── 模式控制 ──────────────────────────────────────────────────────────────────
function enterDrawMode() {
  if (strokesCount.value === 0) {
    strokeColor.value = pickDefaultStrokeColor()
  }
  isDrawMode.value = true
  statusPhase.value = 'standby'
  emit('drawMode', true)
  emit('tetrisHover', true)
  // recognition-stream 用 v-if，nextTick 仅设置 isDrawMode，DOM 尚未渲染
  // 需要再等一帧让 v-if 渲染完毕，再 nextTick 拿到 getBoundingClientRect
  nextTick(() => nextTick(() => {
    updateStreamAnchor()
    // 再延迟一帧确保 PhysicsCharm watch(isDrawing) 拿到正确锚点后再入场
    setTimeout(updateStreamAnchor, 50)
  }))
}

function clearCanvasOnly() {
  // 有笔画才算一次有效"清空"
  if (strokesCount.value > 0) {
    _clearStreak++
    if (_clearStreak >= 3) {
      _clearStreak = 0
      triggerEasterEgg2()
    }
  }
  boardRef.value?.clearBoard()
  strokesCount.value = 0
  aiGuess.value = ''
  statusPhase.value = 'standby'
  // 不退出画图模式
}

function clearCanvas() {
  boardRef.value?.clearBoard()
  strokesCount.value = 0
  aiGuess.value = ''
  statusPhase.value = 'standby'
  isDrawMode.value = false
  emit('drawMode', false)
  emit('tetrisHover', false)
}

// 暴露给父组件：导航跳转时退出画板模式
defineExpose({ exitDrawMode: clearCanvas })

// ── AI 分析（多模型）───────────────────────────────────────────────────────────
async function analyzeDrawing() {
  if (!boardRef.value || strokesCount.value === 0 || isUploading.value) return

  isUploading.value = true
  statusPhase.value = 'uploading'
  aiGuess.value = ''

  try {
    const imageData = boardRef.value.getImageData()
    const result = await analyzeImage(imageData)
    aiGuess.value = result.text
    statusPhase.value = 'done'
    triggerGuessFlash()
  } catch (err: any) {
    aiGuess.value = err?.message || '分析失败，请重试'
    statusPhase.value = 'done'
  } finally {
    isUploading.value = false
  }
}

// ── 生命周期 ──────────────────────────────────────────────────────────────────
onMounted(() => {
  updateStreamAnchor()
  window.addEventListener('resize', updateStreamAnchor)
})
onUnmounted(() => {
  window.removeEventListener('resize', updateStreamAnchor)
})
</script>

<style scoped>
/* ── 容器：固定底层，默认穿透 ── */
.draw-bg-wrap {
  position: fixed;
  inset: 0;
  z-index: -10;
  pointer-events: none;
  overflow: hidden;
}
.draw-bg-wrap.draw-mode {
  pointer-events: auto;
  z-index: 5;
}

/* ══════════════════════════════════════════════════════════
   左侧 TOOL TERMINAL
   ══════════════════════════════════════════════════════════ */
.tool-terminal {
  position: fixed;
  top: 108px;
  left: 20px;
  z-index: 22;
  display: flex;
  flex-direction: column;
  gap: 0;
  background: var(--bg-glass-modal);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid var(--border-glass);
  border-radius: 1.25rem;
  box-shadow: var(--shadow-glass-hover);
  min-width: 172px;
  max-width: 188px;
  pointer-events: auto;
  overflow: hidden;
}

/* 折叠态：压缩宽度 */
.tool-terminal--collapsed {
  min-width: 0;
  max-width: none;
  width: auto;
}

/* 可折叠主体内 padding */
.tool-panel-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 14px 14px;
}

/* 工具栏折叠动画 */
.tool-panel-fold-enter-active,
.tool-panel-fold-leave-active {
  transition: max-height 0.28s cubic-bezier(0.4,0,0.2,1), opacity 0.2s;
  overflow: hidden;
  max-height: 700px;
}
.tool-panel-fold-enter-from,
.tool-panel-fold-leave-to { max-height: 0; opacity: 0; }
.tool-panel-fold-enter-to,
.tool-panel-fold-leave-from { max-height: 700px; opacity: 1; }

.terminal-header {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 11px 14px;
  border-bottom: 1px solid var(--border-glass);
}

/* 可点击折叠 */
.terminal-header--clickable {
  cursor: pointer;
  user-select: none;
  transition: background 0.15s;
}
.terminal-header--clickable:hover { background: var(--surface-pill); }

.terminal-chip {
  font-size: 11px;
  width: 24px;
  height: 24px;
  border-radius: 0.5rem;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 700;
}

/* 折叠指示器（右侧） */
.terminal-collapse-indicator {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}
.terminal-current-icon {
  font-size: 13px;
  line-height: 1;
  opacity: 0.75;
}
.terminal-chevron {
  font-size: 11px;
  color: var(--text-tertiary);
  transition: transform 0.2s ease, color 0.2s;
  line-height: 1;
}
.terminal-chevron--collapsed {
  transform: rotate(-90deg);
}
.terminal-header--clickable:hover .terminal-chevron {
  color: var(--text-primary);
}

.tool-grid {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.tool-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 10px;
  border: 1px solid var(--border-glass);
  border-radius: 0.75rem;
  background: var(--surface-pill);
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
  transition: all 0.15s var(--ease-standard);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.tool-btn:hover {
  border-color: var(--accent);
  color: var(--text-primary);
  background: var(--accent-soft);
}

.tool-btn--active {
  border-color: var(--accent);
  background: var(--accent);
  color: #FFFFFF;
}

.tool-icon {
  font-size: 14px;
  width: 20px;
  text-align: center;
}

.tool-label {
  white-space: nowrap;
}

/* 滑块 */
.slider-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.slider-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.slider-val {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.slider-track-wrap {
  position: relative;
  height: 12px;
  background: var(--surface-pill);
  border: 1px solid var(--border-glass);
  overflow: hidden;
  border-radius: 9999px;
}

.slider-input {
  position: absolute;
  inset: -4px 0;
  width: 100%;
  height: calc(100% + 8px);
  opacity: 0;
  cursor: pointer;
  z-index: 2;
}

.slider-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 9999px;
  transition: width 0.05s linear;
}

.slider-fill--opacity {
  background: linear-gradient(90deg, var(--accent-soft), var(--accent));
}

/* ══════════════════════════════════════════════════════════
   调色板
   ══════════════════════════════════════════════════════════ */
.palette-section {
  display: flex;
  flex-direction: column;
  gap: 7px;
  border-top: 1px solid var(--border-glass);
  padding-top: 9px;
}

.palette-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

/* 当前色预览 + hex 信息 */
.palette-color-info {
  display: flex;
  align-items: center;
  gap: 5px;
}

.color-hex-label {
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 600;
  color: var(--text-tertiary);
  letter-spacing: 0.04em;
}

.color-preview {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 9999px;
  flex-shrink: 0;
  transition: background 0.15s;
}

.color-swatches {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 5px;
  overflow: visible;
  padding: 2px;
  margin: -2px;
}

.swatch-btn {
  width: 100%;
  aspect-ratio: 1;
  border: 1.5px solid transparent;
  border-radius: 9999px;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
  padding: 0;
}
.swatch-btn:hover {
  transform: scale(1.16);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
  z-index: 1;
}
.swatch-btn--active {
  border-color: var(--text-primary) !important;
  box-shadow: 0 0 0 2px var(--bg-canvas), 0 0 0 3.5px var(--accent);
  transform: scale(1.1);
}

/* 自由取色行 —— 整行 label 可点击 */
.free-color-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
  cursor: pointer;
}

.free-color-btn-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.color-picker-input {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
  padding: 0;
  border: none;
}

.color-picker-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 9999px;
  border: 1px solid var(--border-glass);
  font-size: 9px;
  color: rgba(255,255,255,0.9);
  text-shadow: 0 1px 2px rgba(0,0,0,0.45);
  transition: transform 0.15s, box-shadow 0.15s;
}
.free-color-label:hover .color-picker-icon {
  transform: scale(1.08);
  box-shadow: var(--shadow-glass);
}

/* ══════════════════════════════════════════════════════════
   手机端优化（< 640px）
   ══════════════════════════════════════════════════════════ */
@media (max-width: 639px) {
  .tool-terminal {
    top: 100px;
    left: 10px;
    min-width: 150px;
    max-width: 164px;
  }
  .tool-terminal--collapsed {
    min-width: 0;
    max-width: none;
  }
  .terminal-header {
    padding: 8px 10px;
  }
  .tool-panel-body {
    padding: 8px 10px 10px;
    gap: 8px;
  }
  .swatch-btn {
    min-width: 20px;
    min-height: 20px;
  }
  .color-swatches {
    gap: 5px;
  }
  .color-picker-icon {
    width: 26px;
    height: 26px;
    font-size: 10px;
  }
  .slider-track-wrap {
    height: 16px;
  }
  .tool-btn {
    padding: 8px 9px;
    min-height: 36px;
  }
}

/* ── STROKES 计分板（画笔工具区底部）── */
.strokes-board {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0 0;
  border-top: 1px solid var(--border-glass);
}

.strokes-label {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  color: var(--text-tertiary);
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.strokes-val {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  transition: color 0.3s;
}

/* ── CLEAR CANVAS 按钮（独立，始终可见，折叠区外）─────────────────────── */
.tool-clear-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 9px 10px;
  margin-top: 0;
  background: transparent;
  border: none;
  border-top: 1px solid var(--border-glass);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  cursor: pointer;
  transition: color 0.15s, background 0.15s;
}
.tool-clear-btn:not(:disabled):hover {
  color: #EF4444;
  background: rgba(239, 68, 68, 0.08);
}
.tool-clear-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* 面板滑入动画 */
.panel-slide-enter-active {
  transition: opacity 0.3s ease, transform 0.35s var(--ease-emphasized);
}
.panel-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.panel-slide-enter-from {
  opacity: 0;
  transform: translateX(-16px) scale(0.95);
}
.panel-slide-leave-to {
  opacity: 0;
  transform: translateX(-8px) scale(0.97);
}

/* ══════════════════════════════════════════════════════════
   右侧 RECOGNITION STREAM（AI 终端 + 模型选择器）
   ══════════════════════════════════════════════════════════ */
.recognition-stream {
  position: fixed;
  top: 108px;
  right: 20px;
  z-index: 22;
  pointer-events: auto;
  transition: opacity 0.2s;
}

.stream-inner {
  background: var(--bg-glass-modal);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid var(--border-glass);
  border-radius: 1.25rem;
  box-shadow: var(--shadow-glass-hover);
  width: 210px;
  overflow: hidden;
}

.stream-stripe {
  height: 4px;
  width: 100%;
  transition: background 0.4s;
}

.stream-label {
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--text-tertiary);
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.stream-val {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 800;
  color: var(--text-primary);
  line-height: 1.1;
  transition: color 0.3s;
}

.stream-val--status {
  font-size: 12px;
  font-family: var(--font-mono);
  letter-spacing: 0.05em;
}

.stream-val--guess {
  font-size: 12.5px;
  font-family: var(--font-sans);
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1.45;
  white-space: pre-wrap;
  word-break: break-word;
  max-width: 175px;
}

.stream-divider {
  height: 1px;
  background: var(--border-glass);
  margin: 8px 0;
}

.stream-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  padding: 0 14px;
}

.stream-row--guess {
  margin-top: 4px;
  padding-bottom: 14px;
}

/* Model Switcher Row */
.model-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 11px 14px 8px;
}

.model-select {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  padding: 5px 22px 5px 8px;
  border: 1px solid var(--border-glass);
  border-radius: 0.625rem;
  background: var(--surface-pill);
  color: var(--text-primary);
  cursor: pointer;
  outline: none;
  text-transform: uppercase;
  max-width: 136px;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg width='8' height='6' viewBox='0 0 8 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l3 3 3-3' stroke='%23888888' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 7px center;
  transition: border-color 0.15s;
}

/* 当前模型完整名称展示 */
.model-name-row {
  padding: 0 14px 8px;
}

.model-name-full {
  font-family: var(--font-display);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
  text-transform: uppercase;
  line-height: 1.2;
  display: block;
}

.model-select option {
  color: var(--text-primary);
  background: var(--bg-canvas);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  padding: 4px;
}

.model-select:focus {
  border-color: var(--accent);
}

/* Flash 闪烁 */
.recognition--flash .stream-inner {
  animation: stream-flash 0.7s ease-out;
}
@keyframes stream-flash {
  0%   { box-shadow: var(--shadow-glass-hover); }
  30%  { box-shadow: 0 0 0 4px var(--accent-soft), var(--shadow-glass-hover); }
  100% { box-shadow: var(--shadow-glass-hover); }
}

/* ══════════════════════════════════════════════════════════
   左下角控制区 — Glassmorphism 胶囊化
   ══════════════════════════════════════════════════════════ */
.draw-entry-wrap {
  position: fixed;
  bottom: 18px;
  left: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  z-index: 50;
}
.draw-entry-wrap--active { z-index: 60; }

.draw-hint {
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 600;
  color: var(--text-tertiary);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  background: var(--bg-glass-strong);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--border-glass);
  border-radius: 9999px;
  padding: 2px 9px;
  animation: float-hint 2.4s ease-in-out infinite;
  pointer-events: none;
  user-select: none;
}
.draw-hint--strokes {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
  animation: none;
}
.hint-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  flex-shrink: 0;
  transition: background 0.3s;
}

@keyframes float-hint {
  0%, 100% { transform: translateY(0); opacity: 0.6; }
  50%      { transform: translateY(-3px); opacity: 1; }
}

/* DRAW 入口按钮（大圆角毛玻璃胶囊） */
.draw-entry-btn {
  position: relative;
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 12px 22px;
  cursor: pointer;
  background: var(--bg-glass-modal);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  color: var(--text-primary);
  min-width: 196px;
  white-space: nowrap;
  border: 1px solid var(--border-glass);
  border-radius: 9999px;
  box-shadow: var(--shadow-glass-hover);
  transition: transform 0.2s var(--ease-standard), box-shadow 0.2s var(--ease-standard), border-color 0.2s var(--ease-standard), color 0.2s;
  overflow: hidden;
  min-height: 46px;
}
.draw-entry-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  transform: translateY(-2px);
}
.draw-entry-btn:active {
  transform: translateY(0) scale(0.98);
}

.btn-marquee {
  display: none;
}

.btn-label { position: relative; z-index: 3; }
.btn-icon-mobile { display: none; }

/* ANALYZE + CLEAR 按钮组 */
.ctrl-btn-group {
  display: flex;
  gap: 8px;
  pointer-events: auto;
}

.ctrl-btn {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 10px 18px;
  border: 1px solid var(--border-glass);
  border-radius: 9999px;
  cursor: pointer;
  box-shadow: var(--shadow-glass-hover);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  transition: transform 0.18s var(--ease-standard), box-shadow 0.18s var(--ease-standard), background 0.18s, border-color 0.18s, color 0.18s;
  pointer-events: auto;
  position: relative;
  z-index: 20;
  min-height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  white-space: nowrap;
}
.ctrl-btn:active { transform: scale(0.97) !important; }
.ctrl-btn:disabled { opacity: 0.42; cursor: not-allowed; transform: none; }

.ctrl-btn--analyze {
  background: var(--accent);
  border-color: var(--accent);
  color: #FFFFFF;
}
.ctrl-btn--analyze:hover:not(:disabled) {
  opacity: 0.92;
  transform: translateY(-2px);
}

.ctrl-btn--clear {
  background: var(--bg-glass-modal);
  color: var(--text-primary);
  min-width: 42px;
  padding: 10px 14px;
}
.ctrl-btn--clear:hover {
  border-color: #EF4444;
  background: rgba(239, 68, 68, 0.12);
  color: #EF4444;
  transform: translateY(-2px);
}

.ctrl-btn-icon { display: inline-block; margin-right: 5px; transition: transform 0.25s ease; }
.icon--spin { animation: spin-icon 1s linear infinite; }
@keyframes spin-icon { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

/* ctrl-swap 动画 */
.ctrl-swap-enter-active {
  transition: opacity 0.22s ease, transform 0.28s var(--ease-emphasized);
}
.ctrl-swap-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
  position: absolute;
}
.ctrl-swap-enter-from { opacity: 0; transform: translateY(12px) scale(0.95); }
.ctrl-swap-leave-to   { opacity: 0; transform: translateY(6px) scale(0.96); }

/* ══════════════════════════════════════════════════════════
   手机端适配 (≤ 640px)
   ══════════════════════════════════════════════════════════ */
@media (max-width: 640px) {
  .draw-entry-wrap {
    left: 16px;
    bottom: 16px;
    transform: none;
    width: auto;
    max-width: none;
    align-items: center;
    flex-direction: column;
  }
  .draw-hint { display: none; }

  .draw-entry-btn {
    width: 54px !important;
    height: 54px !important;
    min-width: 0 !important;
    min-height: 54px !important;
    padding: 0 !important;
    border-radius: 9999px !important;
    font-size: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: normal !important;
  }
  .draw-entry-btn .btn-label { display: none; }
  .draw-entry-btn .btn-icon-mobile {
    display: block;
    position: relative;
    z-index: 3;
    font-size: 20px;
    line-height: 1;
  }

  .ctrl-btn-group {
    flex-direction: column;
    width: auto;
    gap: 8px;
  }
  .ctrl-btn--analyze,
  .ctrl-btn--clear {
    width: 52px;
    height: 52px;
    min-width: 52px;
    min-height: 52px;
    padding: 0;
    border-radius: 9999px;
    font-size: 17px;
    justify-content: center;
    flex: none;
  }
  .ctrl-btn--analyze .ctrl-btn-text { display: none; }

  .tool-grid { gap: 4px; }
  .tool-btn { padding: 5px 7px; font-size: 9px; }
  .tool-icon { font-size: 12px; width: 16px; }

  .color-swatches {
    grid-template-columns: repeat(4, 1fr);
    gap: 5px;
  }
  .palette-section { gap: 6px; }
  .palette-header .color-preview { width: 14px; height: 14px; }

  .recognition-stream {
    top: 108px;
    right: 10px;
  }
  .stream-inner { width: 156px; }
  .stream-val { font-size: 18px; }

  .model-switch-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 8px 10px 6px;
  }
  .model-select {
    font-size: 9px;
    max-width: 100%;
    width: 100%;
    padding: 4px 22px 4px 7px;
    background-position: right 6px center;
  }
}

/* ── Nordic Winter Glass Christmas accents ── */
.tool-terminal.is-christmas,
.recognition-stream.is-christmas .stream-inner,
.draw-entry-btn.is-christmas {
  border-color: rgba(229, 184, 91, 0.34);
  box-shadow: var(--shadow-glass-hover), 0 0 0 1px rgba(229, 184, 91, 0.14);
}
.tool-terminal.is-christmas .terminal-chip {
  background: var(--festive-gold-soft);
  color: var(--festive-gold);
}
.draw-entry-btn.is-christmas:hover {
  border-color: var(--festive-gold);
  color: var(--festive-gold);
}
</style>
