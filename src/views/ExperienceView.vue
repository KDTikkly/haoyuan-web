<template>
  <div class="max-w-5xl mx-auto px-6 py-12 sm:py-16">

    <!-- ── Page Header ── -->
    <div class="mb-10 border-b pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4" style="border-color: var(--border-glass);">
      <div>
        <div class="glass-pill px-3.5 py-1 font-mono text-xs font-medium mb-4">
          <span class="w-2 h-2 rounded-full" style="background: var(--status-green);"></span>
          {{ $t('experience.badge') }}
        </div>
        <h1 class="font-display font-extrabold text-4xl sm:text-5xl mb-2 tracking-tight" style="color: var(--text-primary);">
          {{ $t('experience.title') }}
        </h1>
        <p class="font-mono text-sm tracking-wider uppercase" style="color: var(--text-muted);">
          {{ $t('experience.subtitle') }}
        </p>
      </div>

      <!-- Dev Mode: + Add Experience -->
      <button
        v-if="isDeveloper"
        type="button"
        class="rounded-full px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider self-start sm:self-end transition-transform hover:-translate-y-0.5"
        style="background: var(--accent); color: #FAF9F6;"
        @click="openCreateDrawer"
      >
        + {{ locale === 'en' ? 'Add Experience' : '新增经历' }}
      </button>
    </div>

    <!-- ── Antigravity / design.md Education Spotlight Viewport ── -->
    <section
      v-if="!loading && educationItems.length > 0"
      v-reveal="0"
      v-ambient-glow
      class="glass-surface rounded-3xl p-5 sm:p-6 mb-10 relative overflow-hidden"
      aria-label="Education Spotlight"
    >
      <!-- Viewport Top Status Bar -->
      <div
        class="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b"
        style="border-color: var(--border-glass);"
      >
        <div class="flex items-center gap-2.5">
          <span class="w-2 h-2 rounded-full" style="background: var(--status-green);"></span>
          <span class="font-mono text-[11px] font-semibold uppercase tracking-widest" style="color: var(--text-primary);">
            {{ locale === 'en' ? 'EDUCATION // ACADEMIC VIEWPORT' : '教育背景 // 学术履历视窗' }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <span class="glass-pill active px-2.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums">
            {{ locale === 'en' ? 'QS Top 100' : 'QS 前 100' }}
          </span>
          <span class="glass-pill px-2.5 py-0.5 font-mono text-[10px] tabular-nums" style="color: var(--text-secondary);">
            GPA 3.6/4.5
          </span>
          <span class="glass-pill px-2.5 py-0.5 font-mono text-[10px] tabular-nums" style="color: var(--text-secondary);">
            Oxford 3.7/4.0
          </span>
          <span class="glass-pill px-2.5 py-0.5 font-mono text-[10px] tabular-nums" style="color: var(--text-secondary);">
            DKU 4.0/4.0
          </span>
        </div>
      </div>

      <!-- 2-Column Bento Degree Cards -->
      <div class="grid md:grid-cols-2 gap-4">
        <article
          v-for="(edu, eIdx) in educationItems"
          :key="edu.id"
          v-ambient-glow
          class="glass-card rounded-2xl p-5 flex flex-col justify-between relative"
        >
          <div>
            <div class="flex items-start justify-between gap-2 mb-3">
              <div class="flex flex-wrap items-center gap-1.5">
                <span
                  class="glass-pill px-2.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums"
                  :class="{ active: eIdx === 0 }"
                >
                  {{ edu.start_date }} — {{ edu.end_date === 'present' ? (locale === 'en' ? 'Present' : '至今') : edu.end_date }}
                </span>
                <span v-if="edu.location" class="font-mono text-[11px]" style="color: var(--text-muted);">
                  · {{ edu.location }}
                </span>
              </div>

              <!-- Dev Mode Edit / Delete -->
              <div v-if="isDeveloper" class="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  class="glass-pill px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                  @click="openEditDrawer(edu)"
                >✎</button>
                <button
                  type="button"
                  class="glass-pill px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                  style="color: var(--accent);"
                  @click="handleDelete(edu)"
                >✕</button>
              </div>
            </div>

            <h2 class="font-display font-bold text-lg sm:text-xl leading-snug mb-1" style="color: var(--text-primary);">
              {{ edu.org }}
            </h2>
            <p class="font-mono text-xs tracking-wide mb-3" style="color: var(--accent);">
              {{ edu.role }}
            </p>

            <p v-if="edu.summary" class="text-sm leading-relaxed mb-4" style="color: var(--text-secondary);">
              <template v-for="(seg, si) in tokenizeMetrics(edu.summary)" :key="si">
                <strong v-if="seg.highlight" class="font-semibold tabular-nums" style="color: var(--text-primary);">{{ seg.text }}</strong>
                <span v-else>{{ seg.text }}</span>
              </template>
            </p>
          </div>

          <div v-if="edu.tags?.length" class="flex flex-wrap gap-1.5 pt-3 border-t" style="border-color: var(--border-glass);">
            <span
              v-for="tag in edu.tags"
              :key="tag"
              class="glass-pill px-2.5 py-0.5 font-mono text-[10px]"
            >{{ tag }}</span>
          </div>
        </article>
      </div>
    </section>

    <!-- ── Category Filter Pills ── -->
    <div class="flex flex-wrap gap-2 mb-10">
      <button
        v-for="f in FILTERS"
        :key="f.key"
        type="button"
        class="glass-pill px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wide"
        :class="{ active: activeCategory === f.key }"
        @click="activeCategory = f.key"
      >
        {{ locale === 'en' ? f.en : f.zh }}
      </button>
    </div>

    <!-- ── Loading Skeleton ── -->
    <div v-if="loading" class="space-y-4">
      <div v-for="n in 3" :key="n" class="glass-card rounded-2xl h-36 animate-pulse" />
    </div>

    <!-- ── Error ── -->
    <div v-else-if="error" class="glass-card rounded-2xl py-16 px-6 text-center">
      <p class="font-mono text-sm" style="color: var(--text-secondary);">⚠ {{ error }}</p>
      <button class="glass-pill active mt-4 px-5 py-2 font-mono text-xs font-semibold" @click="loadExperiences">
        {{ locale === 'en' ? 'Retry' : '重试' }}
      </button>
    </div>

    <!-- ── Dynamic Timeline ── -->
    <div v-else-if="filtered.length > 0" class="relative space-y-5">
      <article
        v-for="(item, idx) in filtered"
        :key="item.id"
        v-reveal="idx * 55"
        v-ambient-glow
        class="glass-card rounded-2xl p-6 relative"
      >
        <div class="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="glass-pill active px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase">
              {{ categoryLabel(item.category) }}
            </span>
            <span class="glass-pill px-2.5 py-0.5 font-mono text-[11px] tabular-nums" style="color: var(--text-secondary);">
              {{ item.start_date }} — {{ item.end_date === 'present' ? (locale === 'en' ? 'Present' : '至今') : item.end_date }}
            </span>
            <span v-if="item.location" class="font-mono text-xs" style="color: var(--text-muted);">
              · {{ item.location }}
            </span>
          </div>

          <!-- Dev Mode Edit / Delete -->
          <div v-if="isDeveloper" class="flex items-center gap-1.5">
            <button
              type="button"
              class="glass-pill px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
              @click="openEditDrawer(item)"
            >✎ Edit</button>
            <button
              type="button"
              class="glass-pill px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
              style="color: var(--accent);"
              @click="handleDelete(item)"
            >✕</button>
          </div>
        </div>

        <h2 class="font-display font-bold text-xl mb-0.5" style="color: var(--text-primary);">
          {{ item.org }}
        </h2>
        <p class="font-mono text-xs uppercase tracking-wider mb-3" style="color: var(--accent);">
          {{ item.role }}
        </p>

        <p v-if="item.summary" class="text-sm leading-relaxed mb-4" style="color: var(--text-secondary);">
          <template v-for="(seg, si) in tokenizeMetrics(item.summary)" :key="si">
            <strong v-if="seg.highlight" class="font-semibold tabular-nums" style="color: var(--text-primary);">{{ seg.text }}</strong>
            <span v-else>{{ seg.text }}</span>
          </template>
        </p>

        <ul v-if="item.highlights?.length" class="space-y-1.5 mb-4 pl-4 list-disc text-sm" style="color: var(--text-secondary);">
          <li v-for="(hl, hIdx) in item.highlights" :key="hIdx">
            <template v-for="(seg, si) in tokenizeMetrics(hl)" :key="si">
              <strong v-if="seg.highlight" class="font-semibold tabular-nums" style="color: var(--text-primary);">{{ seg.text }}</strong>
              <span v-else>{{ seg.text }}</span>
            </template>
          </li>
        </ul>

        <div v-if="item.tags?.length" class="flex flex-wrap gap-1.5 pt-2 border-t" style="border-color: var(--border-glass);">
          <span
            v-for="tag in item.tags"
            :key="tag"
            class="glass-pill px-2.5 py-0.5 font-mono text-[11px]"
          >{{ tag }}</span>
        </div>
      </article>
    </div>

    <!-- ── Empty State ── -->
    <div v-else class="glass-card rounded-2xl py-20 px-6 text-center space-y-3">
      <p class="font-mono text-sm" style="color: var(--text-muted);">
        {{ locale === 'en'
          ? 'No experience entries yet.'
          : '暂无经历条目，登录后可随时可视化添加。' }}
      </p>
      <button
        v-if="isDeveloper"
        type="button"
        class="rounded-full px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider"
        style="background: var(--accent); color: #FAF9F6;"
        @click="openCreateDrawer"
      >
        + {{ locale === 'en' ? 'Add First Experience' : '添加第一条经历' }}
      </button>
    </div>

    <ExperienceEditorDrawer
      :visible="drawerOpen"
      :experience="editingItem"
      @close="drawerOpen = false"
      @saved="loadExperiences"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ExperienceEditorDrawer from '@/components/admin/ExperienceEditorDrawer.vue'
import {
  fetchExperiences,
  deleteExperience,
  EXPERIENCES_CHANGED_EVENT,
  type ExperienceCategory,
  type ExperienceItem,
} from '@/api/experienceService'
import { useDeveloperAuth } from '@/composables/useDeveloperAuth'
import { getFallbackExperiences } from '@/data/experiencesFallback'
import { tokenizeMetrics } from '@/utils/highlightMetrics'

const { locale } = useI18n()
const { isDeveloper } = useDeveloperAuth()

const FILTERS = [
  { key: 'all',       zh: '全部',        en: 'All'       },
  { key: 'work',      zh: '工作 / 实习', en: 'Work'      },
  { key: 'education', zh: '教育背景',    en: 'Education' },
  { key: 'research',  zh: '科研项目',    en: 'Research'  },
  { key: 'award',     zh: '荣誉奖项',    en: 'Award'     },
]

const items = ref<ExperienceItem[]>([])
const loading = ref(true)
const error = ref('')
const activeCategory = ref('all')

const drawerOpen = ref(false)
const editingItem = ref<ExperienceItem | null>(null)

const educationItems = computed(() =>
  items.value.filter((i) => i.category === 'education')
)

const filtered = computed(() => {
  if (activeCategory.value === 'all') {
    // Education is showcased in the top spotlight viewport to avoid duplication in 'All' view
    return items.value.filter((i) => i.category !== 'education')
  }
  return items.value.filter((i) => i.category === activeCategory.value)
})

function categoryLabel(cat: ExperienceCategory): string {
  const f = FILTERS.find((x) => x.key === cat)
  if (!f) return cat
  return locale.value === 'en' ? f.en : f.zh
}

function openCreateDrawer() {
  editingItem.value = null
  drawerOpen.value = true
}

function openEditDrawer(item: ExperienceItem) {
  editingItem.value = item
  drawerOpen.value = true
}

async function handleDelete(item: ExperienceItem) {
  const ok = confirm(
    locale.value === 'en'
      ? `Delete experience "${item.org}"?`
      : `确定删除经历「${item.org}」？`
  )
  if (!ok) return
  try {
    await deleteExperience(item.id)
    await loadExperiences()
  } catch (err: any) {
    alert(err?.message || '删除失败')
  }
}

async function loadExperiences() {
  loading.value = true
  error.value = ''
  const lang = locale.value === 'en' ? 'en' : 'zh'
  try {
    const remote = await fetchExperiences()
    items.value = remote.length > 0 ? remote : getFallbackExperiences(lang)
  } catch {
    items.value = getFallbackExperiences(lang)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadExperiences()
  window.addEventListener(EXPERIENCES_CHANGED_EVENT, loadExperiences)
})

onUnmounted(() => {
  window.removeEventListener(EXPERIENCES_CHANGED_EVENT, loadExperiences)
})

watch(locale, loadExperiences)
</script>
