<template>
  <!-- ════════════════════════════════════════════
       游戏详情侧滑面板 — Memphis Brutalist 升级版 (v2.0)
       - 从右侧滑入，真实侧滑动效
       - Stats 网格：带顶部彩条 + 3px 黑边 + 硬阴影
       - 全量渲染 stats 对象 + reviewMarkdown
  ════════════════════════════════════════════ -->
  <Teleport to="body">
    <Transition name="slide-panel">
      <div
        v-if="isOpen && selectedGame"
        class="fixed inset-0 z-[100] flex items-stretch justify-end md:items-center md:justify-center md:p-6"
      >
        <!-- Backdrop -->
        <div
          class="absolute inset-0 bg-black/50 backdrop-blur-md"
          @click="close"
        ></div>

        <!-- Adaptive Panel: Desktop Centered Spotlight Modal / Mobile Right Slide-Over -->
        <div
          class="detail-panel glass-modal relative z-10 w-full h-full overflow-y-auto
                 rounded-l-3xl border-l flex flex-col
                 md:max-w-2xl md:h-auto md:max-h-[88dvh] md:rounded-3xl md:border"
          style="border-color: var(--border-glass-hover);"
          @click.stop
        >
          <!-- ─── 顶部彩条装饰 ─── -->
          <div
            class="h-[4px] w-full flex-shrink-0"
            :style="{ background: selectedGame.accentColor }"
          ></div>

          <!-- ─── Header with Cover ─── -->
          <div class="relative h-52 overflow-hidden border-b flex-shrink-0" style="border-color: var(--border-glass);">
            <!-- 游戏封面图 -->
            <img
              v-if="selectedGame.coverUrl && !bannerFailed"
              :src="selectedGame.coverUrl"
              :alt="selectedGame.titleEn || selectedGame.title"
              class="w-full h-full object-cover"
              @error="bannerFailed = true"
            />
            <!-- Fallback：Memphis 几何图案 -->
            <MemphisCover v-else :game-id="selectedGame.id" />
            <!-- Title Overlay -->
            <div class="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
              <div class="flex items-center gap-2 mb-1.5">
                <span
                  class="font-mono text-[9px] font-bold px-2.5 py-0.5 rounded-full
                         border border-white/25 text-white uppercase tracking-wider backdrop-blur-md"
                  :style="{ background: selectedGame.accentColor + '99' }"
                >{{ selectedGame.platform }}</span>
                <span
                  v-if="selectedGame.reviewMarkdown"
                  class="font-mono text-[9px] font-bold px-2.5 py-0.5 rounded-full
                         bg-[var(--accent)] text-white uppercase tracking-wider"
                >PM INSIGHT</span>
              </div>
              <h2 class="font-display font-extrabold text-2xl text-white leading-tight drop-shadow">
                {{ locale === 'en' ? selectedGame.titleEn : selectedGame.title }}
              </h2>
            </div>
            <!-- Close Button -->
            <button
              @click="close"
              class="glass-pill absolute top-3.5 right-3.5 w-9 h-9 rounded-full
                     flex items-center justify-center
                     hover:border-[var(--accent)] hover:text-[var(--accent)]
                     transition-all duration-150 font-bold text-sm"
              aria-label="Close"
            >✕</button>
          </div>

          <!-- ─── Body ─── -->
          <div class="p-5 flex flex-col gap-5 flex-1">

            <!-- UID & Nickname 一行 -->
            <div class="flex gap-3">
              <div class="glass-card rounded-2xl flex-1 p-3.5">
                <span class="font-mono text-[9px] uppercase tracking-wider block mb-0.5" style="color: var(--text-tertiary);">NICKNAME</span>
                <span class="font-display font-bold text-base" style="color: var(--text-primary);">{{ selectedGame.nickname || '—' }}</span>
              </div>
              <div class="glass-card rounded-2xl flex-1 p-3.5">
                <span class="font-mono text-[9px] uppercase tracking-wider block mb-0.5" style="color: var(--text-tertiary);">UID</span>
                <span class="font-mono text-base tabular-nums" style="color: var(--text-primary);">{{ selectedGame.uid || '—' }}</span>
              </div>
            </div>

            <!-- Level & Playtime 一行 -->
            <div class="flex gap-3">
              <div
                class="glass-card rounded-2xl flex-1 p-3.5 relative overflow-hidden"
              >
                <span
                  class="absolute top-0 left-0 right-0 h-[3px]"
                  :style="{ background: selectedGame.accentColor }"
                ></span>
                <span class="font-mono text-[9px] uppercase tracking-wider block mb-0.5 mt-1" style="color: var(--text-tertiary);">LEVEL</span>
                <span class="font-display font-bold text-base tabular-nums" :style="{ color: selectedGame.accentColor }">
                  {{ locale === 'en' ? selectedGame.levelEn : selectedGame.level }}
                </span>
              </div>
              <div
                class="glass-card rounded-2xl flex-1 p-3.5 relative overflow-hidden"
              >
                <span
                  class="absolute top-0 left-0 right-0 h-[3px]"
                  :style="{ background: selectedGame.accentColor }"
                ></span>
                <span class="font-mono text-[9px] uppercase tracking-wider block mb-0.5 mt-1" style="color: var(--text-tertiary);">PLAYTIME</span>
                <span class="font-display font-bold text-base tabular-nums" :style="{ color: selectedGame.accentColor }">
                  {{ locale === 'en' ? selectedGame.playtimeEn : selectedGame.playtime }}
                </span>
              </div>
            </div>

            <!-- ═══ 硬核战绩网格（核心升级区域）═══ -->
            <div>
              <div class="flex items-center gap-3 mb-3">
                <span class="font-display font-bold text-sm uppercase tracking-wide" style="color: var(--text-primary);">
                  {{ locale === 'en' ? 'Combat Stats' : '硬核战绩' }}
                </span>
                <div class="flex-1 h-px" style="background: var(--border-glass);"></div>
                <span
                  class="font-mono text-[9px] font-bold px-2.5 py-0.5 rounded-full border uppercase tabular-nums"
                  :style="{ background: selectedGame.accentColor + '1A', borderColor: selectedGame.accentColor + '44', color: selectedGame.accentColor }"
                >{{ Object.keys(selectedGame.stats ?? {}).length }} FIELDS</span>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div
                  v-for="(val, key) in selectedGame.stats"
                  :key="key"
                  class="glass-card rounded-2xl relative stat-card overflow-hidden"
                  :class="[
                    hasDetail(val as string) ? 'cursor-pointer stat-card--expandable' : '',
                    expandedStats.has(key as string) ? 'stat-card--open' : ''
                  ]"
                  @click.stop="hasDetail(val as string) && toggleStat(key as string)"
                >
                  <!-- 顶部彩色标记条 -->
                  <span
                    class="absolute top-0 left-0 right-0 h-[3px] transition-all duration-200"
                    :class="expandedStats.has(key as string) ? 'h-[4px]' : ''"
                    :style="{ background: selectedGame.accentColor }"
                  ></span>

                  <!-- 主行：label + 值 + 展开箭头 -->
                  <div class="p-3.5 flex items-start justify-between gap-1.5">
                    <div class="min-w-0 flex-1">
                      <span class="font-mono text-[9px] uppercase leading-tight tracking-widest block mt-0.5 mb-1 truncate" style="color: var(--text-tertiary);">
                        {{ key }}
                      </span>
                      <div class="flex items-center gap-1.5">
                        <span
                          class="font-display font-bold text-sm leading-snug block truncate tabular-nums"
                          :style="{ color: selectedGame.accentColor }"
                        >{{ (val as string).split(/\s*[/|]\n*/)[0] }}</span>
                      </div>
                    </div>
                    <!-- 有明细才显示展开箭头（旋转指示器） -->
                    <div
                      v-if="hasDetail(val as string)"
                      class="stat-arrow flex-shrink-0 mt-1.5 w-6 h-6 rounded-full
                             border flex items-center justify-center
                             transition-transform duration-250"
                      :class="expandedStats.has(key as string) ? 'rotate-180 stat-arrow--open' : ''"
                      :style="expandedStats.has(key as string)
                        ? { background: selectedGame.accentColor, borderColor: selectedGame.accentColor }
                        : { borderColor: 'var(--border-glass)' }"
                      aria-hidden="true"
                    >
                      <span class="text-[9px] font-black leading-none"
                        :style="expandedStats.has(key as string) ? { color: '#FFFFFF' } : { color: 'var(--text-secondary)' }"
                      >▾</span>
                    </div>
                  </div>

                  <!-- 三级明细展开区域 -->
                  <Transition name="stat-expand">
                    <div
                      v-if="hasDetail(val as string) && expandedStats.has(key as string)"
                      class="stat-detail border-t"
                      style="border-color: var(--border-glass);"
                    >
                      <!-- 明细头部标签 -->
                      <div class="px-3.5 py-1.5 border-b border-dashed" style="border-color: var(--border-glass); background: var(--surface-pill);">
                        <span class="font-mono text-[8px] uppercase tracking-widest" style="color: var(--text-tertiary);">
                          BREAKDOWN
                        </span>
                      </div>
                      <!-- 明细列表 -->
                      <div class="px-3.5 py-2.5 flex flex-col gap-2">
                        <div
                          v-for="item in parseDetail(val as string)"
                          :key="item.label"
                          class="flex items-center justify-between gap-2
                                 border-l-2 pl-2"
                          :style="{ borderLeftColor: selectedGame.accentColor + '70' }"
                        >
                          <span class="font-mono text-[8.5px] uppercase tracking-wide truncate flex-1" style="color: var(--text-secondary);">
                            {{ item.label }}
                          </span>
                          <span
                            class="font-display font-bold text-[11px] flex-shrink-0 tabular-nums"
                            :style="{ color: selectedGame.accentColor }"
                          >{{ item.val }}</span>
                        </div>
                      </div>
                    </div>
                  </Transition>
                </div>
              </div>
            </div>

            <!-- Tags -->
            <div class="flex flex-wrap gap-2">
              <span
                v-for="tag in selectedGame.tags"
                :key="tag"
                class="font-mono text-[10px] font-semibold px-3 py-1 rounded-full border uppercase tracking-wider
                       transition-colors duration-150"
                :style="{ background: selectedGame.accentColor + '16', borderColor: selectedGame.accentColor + '38', color: selectedGame.accentColor }"
              >{{ tag }}</span>
            </div>

            <!-- PM Insight 区域 -->
            <div v-if="selectedGame.reviewMarkdown" class="border-t pt-5" style="border-color: var(--border-glass);">
              <div class="flex items-center gap-3 mb-4">
                <span
                  class="glass-pill active font-display font-bold text-xs uppercase tracking-wider px-3.5 py-1 rounded-full"
                >PM INSIGHTS</span>
                <div class="flex-1 h-px" style="background: var(--border-glass);"></div>
              </div>

              <!-- Loading -->
              <div v-if="reviewLoading" class="flex items-center justify-center py-10">
                <span class="font-mono text-xs animate-pulse tracking-widest uppercase" style="color: var(--text-tertiary);">
                  Loading analysis...
                </span>
              </div>

              <!-- Error -->
              <div
                v-else-if="reviewError"
                class="rounded-2xl border border-red-400/40 bg-red-500/10 p-4"
              >
                <p class="font-mono text-xs text-red-500">{{ reviewError }}</p>
              </div>

              <!-- Rendered Markdown -->
              <div
                v-else-if="reviewContent"
                class="pm-content prose prose-sm max-w-none
                       prose-headings:font-display prose-headings:font-bold
                       prose-p:text-xs prose-p:leading-relaxed
                       prose-strong:font-bold
                       prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-mono
                       prose-ul:list-disc prose-ul:pl-4 prose-li:text-xs"
                v-html="renderedMarkdown"
              ></div>

              <!-- Fallback Summary -->
              <div
                v-else
                class="glass-card rounded-2xl p-4"
              >
                <p class="text-xs leading-relaxed" style="color: var(--text-secondary);">{{ selectedGame.reviewSummary }}</p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { marked } from 'marked'
import MemphisCover from '@/components/MemphisCover.vue'
import { fetchGamingReview } from '@/api/gamingService'

interface LocalGame {
  id: string
  platform: string
  title: string
  titleEn: string
  nickname: string
  uid: string
  level: string
  levelEn: string
  playtime: string
  playtimeEn: string
  estimatedHours: number
  coverUrl: string
  accentColor: string
  stats: Record<string, string>
  tags: string[]
  reviewMarkdown: string
  reviewSummary: string
}

interface Props {
  isOpen: boolean
  selectedGame: LocalGame | null
}

const props = defineProps<Props>()
const emit = defineEmits<{ close: [] }>()

const { locale } = useI18n()

const reviewLoading = ref(false)
const reviewError   = ref('')
const reviewContent = ref('')
const bannerFailed  = ref(false)

// ── 三级折叠：记录哪些 stat key 处于展开状态 ─────────────────────────────────
const expandedStats = reactive<Set<string>>(new Set())

function toggleStat(key: string) {
  if (expandedStats.has(key)) expandedStats.delete(key)
  else expandedStats.add(key)
}

/** 判断某个 stat 值是否包含分隔符（/ 或 | 或换行），可展开为明细 */
function hasDetail(val: string): boolean {
  return /[/|\n]/.test(String(val))
}

/** 将分隔符拆成明细行：`Steam: 450h / Mobile: 200h` → [{label:'Steam', val:'450h'}, ...] */
function parseDetail(val: string): { label: string; val: string }[] {
  return String(val)
    .split(/\s*[/|]\s*/)
    .filter(Boolean)
    .map(part => {
      const idx = part.indexOf(':')
      if (idx > -1) return { label: part.slice(0, idx).trim(), val: part.slice(idx + 1).trim() }
      return { label: '—', val: part.trim() }
    })
}

const renderedMarkdown = computed(() => {
  if (!reviewContent.value) return ''
  try {
    return marked.parse(reviewContent.value)
  } catch {
    return '<p>Failed to render markdown</p>'
  }
})

async function loadReview() {
  if (!props.selectedGame?.reviewMarkdown) {
    reviewContent.value = ''
    return
  }
  reviewLoading.value = true
  reviewError.value   = ''
  try {
    reviewContent.value = await fetchGamingReview(props.selectedGame.id)
  } catch (err: any) {
    reviewError.value   = err.message || 'Unable to load review'
    reviewContent.value = ''
  } finally {
    reviewLoading.value = false
  }
}

watch(() => props.selectedGame, (newGame) => {
  bannerFailed.value  = false
  expandedStats.clear()          // 路由/游戏切换时重置折叠状态
  if (newGame) {
    loadReview()
  } else {
    reviewContent.value = ''
    reviewError.value   = ''
  }
})

function close() {
  emit('close')
}
</script>

<style scoped>
/* ── Stat 卡片交互态 ── */
.stat-card--expandable {
  transition: box-shadow 0.2s var(--ease-standard), transform 0.2s var(--ease-standard), border-color 0.2s var(--ease-standard);
}
.stat-card--expandable:hover {
  box-shadow: var(--shadow-glass-hover);
  transform: translateY(-2px);
}
.stat-card--expandable:active {
  transform: translateY(0) scale(0.99);
}
.stat-card--open {
  box-shadow: var(--shadow-glass-hover);
  border-color: var(--border-glass-hover);
}

/* 箭头指示器 */
.stat-arrow {
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1),
              background 0.18s ease,
              border-color 0.18s ease;
}

/* ── 三级 Stats 折叠展开动画 ── */
.stat-expand-enter-active {
  transition: max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.22s ease;
  overflow: hidden;
}
.stat-expand-leave-active {
  transition: max-height 0.22s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.18s ease;
  overflow: hidden;
}
.stat-expand-enter-from,
.stat-expand-leave-to {
  max-height: 0;
  opacity: 0;
}
.stat-expand-enter-to,
.stat-expand-leave-from {
  max-height: 300px;
  opacity: 1;
}

/* ── 响应式切换动画：PC 端居中放大，移动端右侧滑入 ── */
.slide-panel-enter-active {
  transition: opacity 0.26s ease;
}
.slide-panel-leave-active {
  transition: opacity 0.2s ease;
}
.slide-panel-enter-from,
.slide-panel-leave-to {
  opacity: 0;
}

.slide-panel-enter-active .detail-panel {
  transition: transform 0.32s var(--ease-emphasized), opacity 0.24s ease;
}
.slide-panel-leave-active .detail-panel {
  transition: transform 0.22s var(--ease-standard), opacity 0.18s ease;
}
.slide-panel-enter-from .detail-panel,
.slide-panel-leave-to .detail-panel {
  transform: translateX(100%);
}

@media (min-width: 768px) {
  .slide-panel-enter-from .detail-panel,
  .slide-panel-leave-to .detail-panel {
    transform: translateY(16px) scale(0.94);
    opacity: 0;
  }
}

/* 自定义滚动条 */
.detail-panel::-webkit-scrollbar {
  width: 6px;
}
.detail-panel::-webkit-scrollbar-track {
  background: transparent;
}
.detail-panel::-webkit-scrollbar-thumb {
  background: var(--border-glass-hover);
  border-radius: 9999px;
}

/* PM content prose 样式覆盖 */
.pm-content :deep(h1),
.pm-content :deep(h2),
.pm-content :deep(h3) {
  color: var(--text-primary);
  margin-top: 1.25rem;
  margin-bottom: 0.5rem;
  padding-bottom: 4px;
  border-bottom: 1px solid var(--border-glass);
}
.pm-content :deep(p),
.pm-content :deep(li) {
  color: var(--text-secondary);
}
.pm-content :deep(strong) {
  color: var(--text-primary);
}
.pm-content :deep(code) {
  background: var(--surface-pill);
  color: var(--accent);
}
.pm-content :deep(p) {
  margin-bottom: 0.75rem;
}
.pm-content :deep(ul) {
  margin-bottom: 0.75rem;
}
.pm-content :deep(li) {
  margin-bottom: 0.25rem;
}
</style>
