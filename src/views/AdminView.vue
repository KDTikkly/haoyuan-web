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
import { ref, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ProjectEditorDrawer from '@/components/admin/ProjectEditorDrawer.vue'
import ExperienceEditorDrawer from '@/components/admin/ExperienceEditorDrawer.vue'
import { fetchProjects } from '@/api/projectService'
import { updateAdminProject, deleteAdminProject } from '@/api/adminService'
import { fetchExperiences, deleteExperience, type ExperienceItem } from '@/api/experienceService'
import { useDeveloperAuth } from '@/composables/useDeveloperAuth'
import type { Project } from '@/types/project'

const { locale } = useI18n()
const { isDeveloper, username, openLoginModal, logoutDeveloper } = useDeveloperAuth()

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
    loadProjects()
    loadExperiences()
  }
})

onMounted(() => {
  if (isDeveloper.value) {
    loadProjects()
    loadExperiences()
  }
})
</script>
