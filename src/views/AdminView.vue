<template>
  <div class="max-w-5xl mx-auto px-6 py-12 sm:py-16">
    <!-- Unauthenticated Gate -->
    <div v-if="!isDeveloper" class="glass-card rounded-3xl max-w-md mx-auto p-8 text-center space-y-4">
      <span class="glass-pill active px-3 py-1 font-mono text-[11px] font-semibold uppercase">
        DEV CONSOLE
      </span>
      <h1 class="font-display font-bold text-2xl" style="color: var(--text-primary);">
        {{ locale === 'en' ? 'Developer Authentication Required' : '需要开发者登录' }}
      </h1>
      <p class="font-mono text-xs" style="color: var(--text-muted);">
        {{ locale === 'en'
          ? 'Sign in to manage projects and experiences stored in SQLite.'
          : '登录开发者账号后即可可视化维护项目与个人经历。' }}
      </p>
      <button
        type="button"
        class="rounded-full px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider"
        style="background: var(--accent); color: #FAF9F6;"
        @click="openLoginModal"
      >
        {{ locale === 'en' ? 'Open Login Modal' : '立即登录' }}
      </button>
    </div>

    <!-- Unified Two-Tab Developer Console -->
    <div v-else class="space-y-8">
      <!-- Header -->
      <div class="flex flex-wrap items-center justify-between gap-4 border-b pb-6" style="border-color: var(--border-glass);">
        <div>
          <div class="flex items-center gap-2 mb-2">
            <span class="glass-pill active px-3 py-0.5 font-mono text-[10px] font-semibold uppercase">
              <span class="w-1.5 h-1.5 rounded-full" style="background: var(--accent);"></span>
              DEV MODE · {{ username }}
            </span>
          </div>
          <h1 class="font-display font-extrabold text-3xl sm:text-4xl" style="color: var(--text-primary);">
            {{ locale === 'en' ? 'Content Management Console' : '开发者内容控制台' }}
          </h1>
        </div>

        <button
          type="button"
          class="glass-pill px-4 py-1.5 font-mono text-xs font-semibold"
          @click="logoutDeveloper"
        >
          {{ locale === 'en' ? 'Sign Out' : '退出登录' }}
        </button>
      </div>

      <!-- Global Site Theme Switch (persisted in SQLite via haoyuan-api) -->
      <section class="glass-card rounded-3xl p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="font-mono text-[10px] uppercase tracking-widest" style="color: var(--text-muted);">
                {{ locale === 'en' ? 'SITE APPEARANCE · GLOBAL' : '全站主题皮肤 · 全局开关' }}
              </span>
              <span class="glass-pill active px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase">
                <span class="w-1.5 h-1.5 rounded-full" :style="{ background: globalSkin === 'christmas' ? 'var(--festive-gold)' : 'var(--accent)' }"></span>
                LIVE: {{ globalSkin.toUpperCase() }}
              </span>
            </div>
            <h2 class="font-display font-bold text-lg" style="color: var(--text-primary);">
              {{ locale === 'en' ? 'Global Seasonal Theme' : '全局节日主题控制' }}
            </h2>
          </div>

          <div class="flex items-center gap-2">
            <span v-if="formattedGlobalUpdated" class="font-mono text-[11px] tabular-nums" style="color: var(--text-muted);">
              {{ formattedGlobalUpdated }}
            </span>
            <button
              v-if="isUsingLocalOverride"
              type="button"
              class="glass-pill px-3 py-1 font-mono text-[10px] font-semibold"
              @click="resetLocalOverride"
            >
              {{ locale === 'en' ? 'Sync to Global' : '恢复跟随全局' }}
            </button>
          </div>
        </div>

        <div class="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            class="theme-option-card text-left rounded-2xl border p-4 transition-all"
            :style="{
              background: globalSkin === 'default' ? 'var(--accent-soft)' : 'var(--surface-pill)',
              borderColor: globalSkin === 'default' ? 'var(--accent)' : 'var(--border-glass)',
            }"
            :disabled="savingGlobal"
            @click="handleSelectGlobalSkin('default')"
          >
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="font-display font-bold text-sm" style="color: var(--text-primary);">
                {{ locale === 'en' ? 'Default · Warm Terracotta' : '常规 · 暖中性赤陶' }}
              </span>
              <span class="flex items-center gap-1" aria-hidden="true">
                <span class="w-2.5 h-2.5 rounded-full" style="background: #FAF9F6; border: 1px solid rgba(24,24,27,0.18);"></span>
                <span class="w-2.5 h-2.5 rounded-full" style="background: #D97757;"></span>
                <span class="w-2.5 h-2.5 rounded-full" style="background: #10B981;"></span>
              </span>
            </div>
            <p class="font-mono text-[11px]" style="color: var(--text-muted);">
              {{ locale === 'en' ? 'Clean warm paper & matte charcoal baseline.' : '日常暖白毛玻璃 + 哑光炭黑基线视觉。' }}
            </p>
          </button>

          <button
            type="button"
            class="theme-option-card text-left rounded-2xl border p-4 transition-all"
            :style="{
              background: globalSkin === 'christmas' ? 'var(--festive-gold-soft)' : 'var(--surface-pill)',
              borderColor: globalSkin === 'christmas' ? 'var(--festive-gold)' : 'var(--border-glass)',
            }"
            :disabled="savingGlobal"
            @click="handleSelectGlobalSkin('christmas')"
          >
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="font-display font-bold text-sm" style="color: var(--text-primary);">
                {{ locale === 'en' ? 'Christmas · Nordic Winter' : '圣诞 · 北欧暖冬毛玻璃' }}
              </span>
              <span class="flex items-center gap-1" aria-hidden="true">
                <span class="w-2.5 h-2.5 rounded-full" style="background: #C83E3B;"></span>
                <span class="w-2.5 h-2.5 rounded-full" style="background: #1E6B52;"></span>
                <span class="w-2.5 h-2.5 rounded-full" style="background: #E5B85B;"></span>
              </span>
            </div>
            <p class="font-mono text-[11px]" style="color: var(--text-muted);">
              {{ locale === 'en' ? 'Snowfall, champagne lights, Santa hat & winter canvas.' : '飘雪动效、暖金彩灯、头像圣诞帽与冬日涂鸦板。' }}
            </p>
          </button>
        </div>

        <div
          v-if="themeFeedback"
          class="rounded-xl border px-3.5 py-2 font-mono text-xs flex items-center justify-between"
          :style="{
            borderColor: themeFeedback.type === 'error' ? '#EF4444' : 'var(--status-green)',
            background: themeFeedback.type === 'error' ? 'rgba(239, 68, 68, 0.10)' : 'var(--festive-green-soft)',
            color: themeFeedback.type === 'error' ? '#EF4444' : 'var(--text-primary)',
          }"
        >
          <span>{{ themeFeedback.message }}</span>
          <button type="button" class="text-[11px] opacity-70 hover:opacity-100" @click="themeFeedback = null">✕</button>
        </div>
      </section>

      <!-- Tabs + Primary Add Action -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="glass-pill px-4 py-1.5 font-mono text-xs font-semibold uppercase"
            :class="{ active: activeTab === 'projects' }"
            @click="activeTab = 'projects'"
          >
            Projects <span class="opacity-70 tabular-nums">{{ projects.length }}</span>
          </button>
          <button
            type="button"
            class="glass-pill px-4 py-1.5 font-mono text-xs font-semibold uppercase"
            :class="{ active: activeTab === 'experiences' }"
            @click="activeTab = 'experiences'"
          >
            Experiences <span class="opacity-70 tabular-nums">{{ experiences.length }}</span>
          </button>
        </div>

        <button
          v-if="activeTab === 'projects'"
          type="button"
          class="rounded-full px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider"
          style="background: var(--accent); color: #FAF9F6;"
          @click="openNewProject"
        >+ New Project</button>
        <button
          v-else
          type="button"
          class="rounded-full px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider"
          style="background: var(--accent); color: #FAF9F6;"
          @click="openNewExperience"
        >+ New Experience</button>
      </div>

      <!-- Tab 1: Projects -->
      <div v-if="activeTab === 'projects'" class="space-y-3">
        <div v-if="loadingProjects" class="glass-card rounded-2xl p-8 text-center font-mono text-xs" style="color: var(--text-muted);">
          Loading projects...
        </div>
        <div
          v-for="p in projects"
          :key="p.id"
          class="glass-card rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4"
        >
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 mb-0.5">
              <span class="font-display font-bold text-base truncate" style="color: var(--text-primary);">{{ p.title }}</span>
              <span v-if="p.location?.name" class="glass-pill px-2 py-0.5 font-mono text-[10px]">{{ p.location.name }}</span>
            </div>
            <p class="font-mono text-[11px] tabular-nums" style="color: var(--text-muted);">
              {{ p.id }} · {{ p.date }}
            </p>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
              :class="{ active: p.featured }"
              :disabled="togglingId === p.id"
              @click="toggleFeatured(p)"
            >
              {{ p.featured ? '★ Featured' : '☆ Normal' }}
            </button>
            <button
              type="button"
              class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
              @click="openEditProject(p)"
            >✎ Edit</button>
            <button
              type="button"
              class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
              style="color: var(--accent);"
              @click="removeProject(p)"
            >Del</button>
          </div>
        </div>
      </div>

      <!-- Tab 2: Experiences -->
      <div v-if="activeTab === 'experiences'" class="space-y-3">
        <div v-if="loadingExperiences" class="glass-card rounded-2xl p-8 text-center font-mono text-xs" style="color: var(--text-muted);">
          Loading experiences...
        </div>
        <div
          v-else-if="experiences.length === 0"
          class="glass-card rounded-2xl p-12 text-center font-mono text-xs"
          style="color: var(--text-muted);"
        >
          暂无经历记录，点击右上角「+ New Experience」创建。
        </div>
        <div
          v-for="exp in experiences"
          :key="exp.id"
          class="glass-card rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4"
        >
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 mb-0.5">
              <span class="glass-pill active px-2 py-0.5 font-mono text-[10px] uppercase">{{ exp.category }}</span>
              <span class="font-display font-bold text-base truncate" style="color: var(--text-primary);">{{ exp.org }}</span>
            </div>
            <p class="font-mono text-[11px] tabular-nums" style="color: var(--text-muted);">
              {{ exp.role }} · {{ exp.start_date }} — {{ exp.end_date }}
            </p>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
              @click="openEditExperience(exp)"
            >✎ Edit</button>
            <button
              type="button"
              class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
              style="color: var(--accent);"
              @click="removeExperience(exp)"
            >Del</button>
          </div>
        </div>
      </div>
    </div>

    <ProjectEditorDrawer
      :visible="projDrawerOpen"
      :project="editingProject"
      @close="projDrawerOpen = false"
      @saved="loadProjects"
    />
    <ExperienceEditorDrawer
      :visible="expDrawerOpen"
      :experience="editingExperience"
      @close="expDrawerOpen = false"
      @saved="loadExperiences"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ProjectEditorDrawer from '@/components/admin/ProjectEditorDrawer.vue'
import ExperienceEditorDrawer from '@/components/admin/ExperienceEditorDrawer.vue'
import { fetchProjects } from '@/api/projectService'
import { updateAdminProject, deleteAdminProject } from '@/api/adminService'
import { fetchExperiences, deleteExperience, type ExperienceItem } from '@/api/experienceService'
import type { SiteSkin } from '@/api/settingsService'
import { useDeveloperAuth } from '@/composables/useDeveloperAuth'
import { useTheme } from '@/composables/useTheme'
import type { Project } from '@/types/project'

const { locale } = useI18n()
const { isDeveloper, username, openLoginModal, logoutDeveloper } = useDeveloperAuth()
const {
  globalSkin,
  globalUpdatedAt,
  isUsingLocalOverride,
  savingGlobal,
  syncGlobalSkin,
  saveGlobalSkin,
  resetLocalOverride,
} = useTheme()

const themeFeedback = ref<{ type: 'ok' | 'error'; message: string } | null>(null)
const formattedGlobalUpdated = computed(() => {
  if (!globalUpdatedAt.value) return ''
  const d = new Date(globalUpdatedAt.value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString(locale.value === 'en' ? 'en-US' : 'zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
})

async function handleSelectGlobalSkin(skin: SiteSkin) {
  if (savingGlobal.value) return
  themeFeedback.value = null
  try {
    await saveGlobalSkin(skin)
    themeFeedback.value = {
      type: 'ok',
      message:
        locale.value === 'en'
          ? `Global site theme updated to ${skin.toUpperCase()}.`
          : `全站主题已切换为「${skin === 'christmas' ? '圣诞 · 北欧暖冬毛玻璃' : '常规 · 暖中性赤陶'}」并持久化保存。`,
    }
  } catch (err: any) {
    themeFeedback.value = {
      type: 'error',
      message:
        err?.message ||
        (locale.value === 'en' ? 'Failed to update global theme.' : '更新全局主题失败，请检查后端连接。'),
    }
  }
}

const activeTab = ref<'projects' | 'experiences'>('projects')

const projects = ref<Project[]>([])
const loadingProjects = ref(false)
const togglingId = ref<string | null>(null)

const experiences = ref<ExperienceItem[]>([])
const loadingExperiences = ref(false)

const projDrawerOpen = ref(false)
const editingProject = ref<Project | null>(null)

const expDrawerOpen = ref(false)
const editingExperience = ref<ExperienceItem | null>(null)

async function loadProjects() {
  loadingProjects.value = true
  try {
    projects.value = await fetchProjects({ lang: 'zh' })
  } finally {
    loadingProjects.value = false
  }
}

async function loadExperiences() {
  loadingExperiences.value = true
  try {
    experiences.value = await fetchExperiences()
  } finally {
    loadingExperiences.value = false
  }
}

function openNewProject() {
  editingProject.value = null
  projDrawerOpen.value = true
}

function openEditProject(p: Project) {
  editingProject.value = p
  projDrawerOpen.value = true
}

async function toggleFeatured(p: Project) {
  togglingId.value = p.id
  try {
    await updateAdminProject(p.id, { featured: !p.featured })
    p.featured = !p.featured
  } catch (err: any) {
    alert(err?.message || '更新失败')
  } finally {
    togglingId.value = null
  }
}

async function removeProject(p: Project) {
  if (!confirm(`确定删除项目「${p.title}」？`)) return
  try {
    await deleteAdminProject(p.id)
    await loadProjects()
  } catch (err: any) {
    alert(err?.message || '删除失败')
  }
}

function openNewExperience() {
  editingExperience.value = null
  expDrawerOpen.value = true
}

function openEditExperience(exp: ExperienceItem) {
  editingExperience.value = exp
  expDrawerOpen.value = true
}

async function removeExperience(exp: ExperienceItem) {
  if (!confirm(`确定删除经历「${exp.org}」？`)) return
  try {
    await deleteExperience(exp.id)
    await loadExperiences()
  } catch (err: any) {
    alert(err?.message || '删除失败')
  }
}

watch(isDeveloper, (authed) => {
  if (authed) {
    syncGlobalSkin()
    loadProjects()
    loadExperiences()
  }
})

onMounted(() => {
  if (isDeveloper.value) {
    syncGlobalSkin()
    loadProjects()
    loadExperiences()
  }
})
</script>
