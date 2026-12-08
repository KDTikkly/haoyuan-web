<template>
  <div class="max-w-6xl mx-auto px-6 py-12 sm:py-16">

    <!-- ── Two-Column Glassmorphism Hero (Left: Meta & Filters | Right: COBE Globe & City Pills) ── -->
    <section
      class="glass-card rounded-3xl p-6 sm:p-8 lg:p-10 mb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
    >
      <!-- Left Column: Title, Intro, Stats Pills, Tag Filters -->
      <div class="lg:col-span-7 flex flex-col gap-5">
        <div class="flex flex-wrap items-center gap-2">
          <span class="glass-pill px-3.5 py-1 font-mono text-xs font-medium">
            <span class="w-2 h-2 rounded-full" style="background: var(--status-green);"></span>
            {{ $t('projects.badge') }}
          </span>
          <span class="glass-pill px-3 py-1 font-mono text-xs tabular-nums" style="color: var(--text-secondary);">
            {{ projects.length }} {{ locale === 'en' ? 'Projects' : '个项目' }}
          </span>
          <span class="glass-pill px-3 py-1 font-mono text-xs tabular-nums" style="color: var(--text-secondary);">
            {{ featuredCount }} {{ locale === 'en' ? 'Featured' : '精选' }}
          </span>
          <span v-if="cityMarkers.length > 0" class="glass-pill px-3 py-1 font-mono text-xs tabular-nums" style="color: var(--text-secondary);">
            {{ cityMarkers.length }} {{ locale === 'en' ? 'Cities' : '座城市' }}
          </span>
          <!-- Dev Mode: + Add Project -->
          <button
            v-if="isDeveloper"
            type="button"
            class="rounded-full px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider transition-transform hover:-translate-y-0.5"
            style="background: var(--accent); color: #FAF9F6;"
            @click="openCreateDrawer"
          >
            + {{ locale === 'en' ? 'Add Project' : '新建项目' }}
          </button>
        </div>

        <div>
          <h1
            class="font-display font-extrabold text-4xl sm:text-5xl mb-3 tracking-tight"
            style="color: var(--text-primary);"
          >
            {{ $t('projects.title') }}
          </h1>
          <p class="font-mono text-sm tracking-wider uppercase" style="color: var(--text-muted);">
            {{ $t('projects.subtitle') }}
          </p>
        </div>

        <!-- Tag Filter Pills + Sort Toggle -->
        <div class="flex flex-wrap items-center gap-2 pt-2">
          <button
            v-for="tag in allTags"
            :key="tag"
            class="glass-pill px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wide uppercase"
            :class="{ active: activeTag === tag }"
            @click="toggleTag(tag)"
          >{{ tag }}</button>

          <span class="w-px h-5 hidden sm:block" style="background: var(--border-glass);"></span>

          <button
            class="glass-pill px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wide uppercase"
            :class="{ active: sortByDate }"
            @click="sortByDate = !sortByDate"
          >
            <span>{{ sortByDate
              ? (locale === 'en' ? '↓ Newest First' : '↓ 最新优先')
              : (locale === 'en' ? 'Default Order' : '默认排序')
            }}</span>
          </button>
        </div>
      </div>

      <!-- Right Column: COBE Fibonacci Dot-Matrix Globe + City Pills -->
      <div class="lg:col-span-5 flex flex-col items-center gap-4">
        <ProjectGlobe
          :markers="cityMarkers"
          :focused-city="activeCity"
        />

        <!-- Dynamic City Filter Pills -->
        <div v-if="cityMarkers.length > 0" class="flex flex-wrap items-center justify-center gap-2 w-full">
          <button
            class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
            :class="{ active: activeCity === null }"
            @click="activeCity = null"
          >
            {{ locale === 'en' ? 'All Locations' : '全部地区' }}
            <span class="opacity-70 tabular-nums">{{ projects.length }}</span>
          </button>

          <button
            v-for="city in cityMarkers"
            :key="city.name"
            class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
            :class="{ active: activeCity === city.name }"
            @click="toggleCity(city.name)"
          >
            <span>{{ city.name }}</span>
            <span class="opacity-70 tabular-nums">{{ city.count }}</span>
          </button>
        </div>
      </div>
    </section>

    <!-- ── Loading Skeleton ── -->
    <div v-if="loading" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
      <div
        v-for="n in 3"
        :key="n"
        class="glass-card rounded-2xl h-72 animate-pulse"
      />
    </div>

    <!-- ── Error ── -->
    <div
      v-else-if="error"
      class="glass-card rounded-2xl py-16 px-6 text-center"
    >
      <p class="font-mono text-sm" style="color: var(--text-secondary);">⚠ {{ $t('projects.error') }}：{{ error }}</p>
      <button
        class="glass-pill active mt-4 px-5 py-2 font-mono text-xs font-semibold"
        @click="loadProjects"
      >{{ $t('projects.retry') }}</button>
    </div>

    <!-- ── Project Grid ── -->
    <TransitionGroup
      v-else
      name="cards"
      tag="div"
      class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
    >
      <div
        v-for="(p, idx) in filtered"
        :key="p.id"
        v-reveal="idx * 50"
        class="relative group/dev"
      >
        <ProjectCard
          :project="p"
          @open="openProject(p)"
        />
        <!-- Dev Mode inline Edit / Delete overlay -->
        <div
          v-if="isDeveloper"
          class="absolute top-3 right-3 z-20 flex items-center gap-1.5"
        >
          <button
            type="button"
            class="glass-pill px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
            title="Edit project"
            @click.stop="openEditDrawer(p)"
          >✎ Edit</button>
          <button
            type="button"
            class="glass-pill px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
            style="color: var(--accent);"
            title="Delete project"
            @click.stop="handleDeleteProject(p)"
          >✕</button>
        </div>
      </div>
    </TransitionGroup>

    <!-- ── Empty State ── -->
    <div
      v-if="!loading && !error && filtered.length === 0"
      class="glass-card rounded-2xl py-20 px-6 text-center"
    >
      <p class="font-mono text-sm" style="color: var(--text-muted);">
        {{ locale === 'en'
          ? 'No projects match the current filter.'
          : '当前筛选条件下暂无项目。' }}
      </p>
      <button
        class="glass-pill active mt-4 px-4 py-1.5 font-mono text-xs font-semibold"
        @click="resetFilters"
      >
        {{ locale === 'en' ? 'Reset Filters' : '重置筛选' }}
      </button>
    </div>

    <ProjectSlideOver
      :project="activeProject"
      :visible="!!activeProject"
      @close="activeProject = null"
    />

    <ProjectEditorDrawer
      :visible="editorOpen"
      :project="editingProject"
      @close="editorOpen = false"
      @saved="loadProjects"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ProjectCard from '@/components/ProjectCard.vue'
import ProjectSlideOver from '@/components/ProjectSlideOver.vue'
import ProjectGlobe, { type GlobeMarkerInput } from '@/components/ProjectGlobe.vue'
import ProjectEditorDrawer from '@/components/admin/ProjectEditorDrawer.vue'
import { fetchProjects, FEATURED_CHANGED_EVENT } from '@/api/projectService'
import { deleteAdminProject } from '@/api/adminService'
import { useDeveloperAuth } from '@/composables/useDeveloperAuth'
import type { Project } from '@/types/project'

const { locale } = useI18n()
const { isDeveloper } = useDeveloperAuth()

const projects = ref<Project[]>([])
const loading = ref(true)
const error = ref('')
const activeTag = ref('All')
const activeCity = ref<string | null>(null)
const sortByDate = ref(false)
const activeProject = ref<Project | null>(null)

const editorOpen = ref(false)
const editingProject = ref<Project | null>(null)

function openCreateDrawer() {
  editingProject.value = null
  editorOpen.value = true
}

function openEditDrawer(p: Project) {
  editingProject.value = p
  editorOpen.value = true
}

async function handleDeleteProject(p: Project) {
  const ok = confirm(
    locale.value === 'en'
      ? `Delete project "${p.title}" (${p.id})?`
      : `确定删除项目「${p.title}」（${p.id}）？`
  )
  if (!ok) return
  try {
    await deleteAdminProject(p.id)
    if (activeProject.value?.id === p.id) activeProject.value = null
    await loadProjects()
  } catch (err: any) {
    alert(err?.message || '删除失败')
  }
}

const allTags = computed(() => {
  const set = new Set<string>(['All'])
  for (const p of projects.value) {
    for (const tag of p.tags ?? []) {
      set.add(tag)
    }
  }
  return Array.from(set)
})

const featuredCount = computed(() => projects.value.filter((p) => p.featured).length)

const cityMarkers = computed<GlobeMarkerInput[]>(() => {
  const map = new Map<string, GlobeMarkerInput>()
  for (const p of projects.value) {
    const loc = p.location
    if (!loc || !loc.name || !Number.isFinite(loc.lat) || !Number.isFinite(loc.lng)) {
      continue
    }
    const existing = map.get(loc.name)
    if (existing) {
      existing.count += 1
    } else {
      map.set(loc.name, {
        name: loc.name,
        lat: loc.lat,
        lng: loc.lng,
        count: 1,
      })
    }
  }
  return Array.from(map.values())
})

function toggleTag(tag: string) {
  activeTag.value = activeTag.value === tag ? 'All' : tag
}

function toggleCity(cityName: string) {
  activeCity.value = activeCity.value === cityName ? null : cityName
}

function resetFilters() {
  activeTag.value = 'All'
  activeCity.value = null
}

function openProject(p: Project) {
  activeProject.value = p
  if (p.location?.name && Number.isFinite(p.location.lat) && Number.isFinite(p.location.lng)) {
    activeCity.value = p.location.name
  }
}

const filtered = computed(() => {
  let list = projects.value
  if (activeTag.value !== 'All') {
    list = list.filter((p) => (p.tags ?? []).includes(activeTag.value))
  }
  if (activeCity.value) {
    list = list.filter((p) => p.location?.name === activeCity.value)
  }
  if (sortByDate.value) {
    list = [...list].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
  }
  return list
})

async function loadProjects() {
  loading.value = true
  error.value = ''
  try {
    projects.value = await fetchProjects()
  } catch (e: any) {
    error.value = e?.message ?? (locale.value === 'en' ? 'Unknown error' : '未知错误')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadProjects()
  window.addEventListener(FEATURED_CHANGED_EVENT, loadProjects)
})

onUnmounted(() => {
  window.removeEventListener(FEATURED_CHANGED_EVENT, loadProjects)
})

watch(locale, loadProjects)
</script>

<style scoped>
.cards-enter-active { transition: all 0.25s ease; }
.cards-leave-active { transition: all 0.2s ease; position: absolute; }
.cards-enter-from  { opacity: 0; transform: translateY(10px); }
.cards-leave-to    { opacity: 0; transform: translateY(-6px); }
</style>
