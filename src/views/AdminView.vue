<template>
  <!--
    AdminView.vue  (/hidden-admin)
    仅供站主使用的极简 Brutalist 风格内容管理后台
    · 密码鉴权（比对 Vercel 环境变量 ADMIN_PASSWORD）
    · 新增/编辑项目 JSON 后通过 GitHub API 写入仓库，触发 Vercel 重建
  -->
  <div class="min-h-[calc(100vh-4rem)] bg-warm-white px-4 py-12">
    <div class="max-w-3xl mx-auto">

      <!-- ── 鉴权界面 ── -->
      <div v-if="!authed" class="flex items-center justify-center min-h-[60vh]">
        <div class="w-full max-w-sm border-[3px] border-ink shadow-[8px_8px_0_0_#1A1A1A] bg-warm-beige">

          <!-- Header -->
          <div class="px-6 py-4 border-b-[3px] border-ink bg-ink">
            <div class="flex items-center gap-3">
              <div class="w-4 h-4 bg-memphis-yellow rotate-45 border border-warm-white/40"></div>
              <span class="font-display font-bold text-warm-white tracking-tight">ADMIN ACCESS</span>
            </div>
          </div>

          <form class="px-6 py-8 space-y-6" @submit.prevent="doLogin">
            <div>
              <label class="block font-mono text-xs font-bold uppercase tracking-widest text-ink mb-2">
                PASSPHRASE
              </label>
              <input
                v-model="passwordInput"
                type="password"
                autocomplete="current-password"
                placeholder="••••••••"
                class="w-full border-[3px] border-ink bg-warm-white px-4 py-3
                       font-mono text-sm text-ink placeholder-ink/30
                       focus:outline-none focus:shadow-[4px_4px_0_0_#2979FF]
                       transition-shadow duration-150"
              />
            </div>

            <!-- Error -->
            <p v-if="loginError" class="font-mono text-xs text-memphis-coral font-bold">
              ⚠ {{ loginError }}
            </p>

            <button
              type="submit"
              :disabled="loggingIn || !passwordInput"
              class="w-full py-3 border-[3px] border-ink bg-memphis-yellow font-mono text-sm font-bold
                     shadow-[4px_4px_0_0_#1A1A1A]
                     hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]
                     active:shadow-none active:translate-x-[4px] active:translate-y-[4px]
                     transition-[transform,box-shadow] duration-150
                     disabled:opacity-40 disabled:pointer-events-none"
            >
              {{ loggingIn ? 'VERIFYING...' : 'ENTER →' }}
            </button>
          </form>
        </div>
      </div>

      <!-- ── 后台主界面 ── -->
      <div v-else>

        <!-- Page Title Bar -->
        <div class="flex items-center justify-between mb-10">
          <div>
            <div class="inline-flex items-center gap-2 border-2 border-ink px-3 py-1 font-mono text-xs bg-memphis-yellow mb-3">
              <span class="w-2 h-2 bg-ink"></span>
              ADMIN PANEL
            </div>
            <h1 class="font-display font-extrabold text-4xl">Content Manager</h1>
            <p class="font-mono text-xs text-ink/50 mt-1 uppercase tracking-widest">
              Write directly to GitHub · Triggers Vercel rebuild
            </p>
          </div>
          <button
            class="font-mono text-xs border-2 border-ink px-3 py-1.5 bg-warm-beige
                   hover:bg-ink hover:text-warm-white transition-colors"
            @click="authed = false; activeTab = 'add'"
          >LOGOUT</button>
        </div>

        <!-- Tab Bar -->
        <div class="flex gap-0 mb-8 border-[3px] border-ink overflow-hidden shadow-[4px_4px_0_0_#1A1A1A]">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="flex-1 py-3 font-mono text-xs font-bold uppercase tracking-wider
                   border-r-[3px] last:border-r-0 border-ink
                   transition-colors duration-100"
            :class="activeTab === tab.key ? 'bg-ink text-warm-white' : 'bg-warm-beige text-ink hover:bg-warm-white'"
            @click="activeTab = tab.key; clearFormState()"
          >{{ tab.label }}</button>
        </div>

        <!-- ── Tab: Add Project ── -->
        <div v-if="activeTab === 'add' || activeTab === 'edit'">
          <form class="space-y-6" @submit.prevent="submitProject">

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <!-- ID -->
              <div>
                <label class="admin-label">PROJECT ID *</label>
                <input v-model="form.id" type="text" placeholder="cosmolyra" required
                  class="admin-input" :disabled="activeTab === 'edit'" />
                <p class="font-mono text-[10px] text-ink/40 mt-1">唯一标识，对应 content_path 文件名</p>
              </div>
              <!-- Date -->
              <div>
                <label class="admin-label">DATE *</label>
                <input v-model="form.date" type="month" required class="admin-input" />
              </div>
            </div>

            <!-- Title ZH / EN -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label class="admin-label">TITLE (ZH) *</label>
                <input v-model="form.title_zh" type="text" placeholder="项目标题" required class="admin-input" />
              </div>
              <div>
                <label class="admin-label">TITLE (EN) *</label>
                <input v-model="form.title_en" type="text" placeholder="Project Title" required class="admin-input" />
              </div>
            </div>

            <!-- Subtitle ZH / EN -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label class="admin-label">SUBTITLE (ZH)</label>
                <input v-model="form.subtitle_zh" type="text" class="admin-input" />
              </div>
              <div>
                <label class="admin-label">SUBTITLE (EN)</label>
                <input v-model="form.subtitle_en" type="text" class="admin-input" />
              </div>
            </div>

            <!-- Description ZH / EN -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label class="admin-label">DESCRIPTION (ZH) *</label>
                <textarea v-model="form.desc_zh" rows="3" required class="admin-input resize-none" />
              </div>
              <div>
                <label class="admin-label">DESCRIPTION (EN) *</label>
                <textarea v-model="form.desc_en" rows="3" required class="admin-input resize-none" />
              </div>
            </div>

            <!-- Tags + Cover -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label class="admin-label">TAGS (逗号分隔)</label>
                <input v-model="form.tagsRaw" type="text" placeholder="Vue, AI, Design" class="admin-input" />
              </div>
              <div>
                <label class="admin-label">COVER URL</label>
                <input v-model="form.cover" type="text" placeholder="https://res.cloudinary.com/..." class="admin-input" />
              </div>
            </div>

            <!-- Optional Geographic Location -->
            <div class="border-[3px] border-ink/20 p-4 bg-warm-beige/40 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <label class="admin-label !mb-0">LOCATION 地理坐标 (可选)</label>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="preset in CITY_PRESETS"
                    :key="preset.name"
                    type="button"
                    class="px-2.5 py-1 border-2 border-ink bg-warm-white font-mono text-[10px] font-bold
                           hover:bg-memphis-yellow transition-colors"
                    @click="applyCityPreset(preset)"
                  >
                    {{ preset.label }}
                  </button>
                  <button
                    v-if="form.location_name || form.location_lat !== '' || form.location_lng !== ''"
                    type="button"
                    class="px-2 py-1 border-2 border-ink/40 bg-warm-white font-mono text-[10px] text-ink/60
                           hover:border-memphis-coral hover:text-memphis-coral transition-colors"
                    @click="clearLocation"
                  >
                    CLEAR
                  </button>
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label class="admin-label">CITY / NAME</label>
                  <input v-model="form.location_name" type="text" placeholder="Shenzhen, CN" class="admin-input" />
                </div>
                <div>
                  <label class="admin-label">LAT (-90 ~ 90)</label>
                  <input v-model="form.location_lat" type="number" step="any" placeholder="22.5431" class="admin-input" />
                </div>
                <div>
                  <label class="admin-label">LNG (-180 ~ 180)</label>
                  <input v-model="form.location_lng" type="number" step="any" placeholder="114.0579" class="admin-input" />
                </div>
              </div>
            </div>

            <!-- Markdown 正文 -->
            <div>
              <label class="admin-label">MARKDOWN CONTENT</label>
              <textarea
                v-model="form.markdown"
                rows="12"
                placeholder="# 项目标题&#10;&#10;内容..."
                class="admin-input resize-y font-mono text-xs"
              />
              <p class="font-mono text-[10px] text-ink/40 mt-1">
                提交后将通过 JWT 鉴权实时写入后端 SQLite 数据库，即时生效（无需重新构建前端）
              </p>
            </div>

            <!-- Featured -->
            <div class="flex items-center gap-3">
              <button
                type="button"
                class="w-6 h-6 border-[3px] border-ink flex items-center justify-center
                       transition-colors duration-100"
                :class="form.featured ? 'bg-memphis-yellow' : 'bg-warm-white'"
                @click="form.featured = !form.featured"
              >
                <span v-if="form.featured" class="font-bold text-xs">✓</span>
              </button>
              <label class="font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
                @click="form.featured = !form.featured">FEATURED 精选</label>
            </div>

            <!-- Submit button -->
            <div class="flex gap-4">
              <button
                type="submit"
                :disabled="saving"
                class="flex-1 py-3.5 border-[3px] border-ink bg-memphis-mint font-mono text-sm font-bold
                       shadow-[5px_5px_0_0_#1A1A1A]
                       hover:shadow-[2px_2px_0_0_#1A1A1A] hover:translate-x-[3px] hover:translate-y-[3px]
                       active:shadow-none active:translate-x-[5px] active:translate-y-[5px]
                       transition-[transform,box-shadow] duration-150
                       disabled:opacity-40 disabled:pointer-events-none"
              >
                {{ saving ? '⏳ SAVING...' : (activeTab === 'edit' ? '💾 UPDATE PROJECT' : '🚀 PUBLISH PROJECT') }}
              </button>
              <button
                v-if="activeTab === 'edit'"
                type="button"
                class="px-6 py-3.5 border-[3px] border-ink bg-warm-beige font-mono text-sm font-bold
                       shadow-[5px_5px_0_0_#1A1A1A]
                       hover:shadow-none hover:translate-x-[5px] hover:translate-y-[5px]
                       transition-[transform,box-shadow] duration-150"
                @click="cancelEdit"
              >CANCEL</button>
            </div>

            <!-- Save result -->
            <div v-if="saveResult" class="border-[3px] p-4 font-mono text-sm"
              :class="saveResult.ok
                ? 'border-memphis-mint bg-memphis-mint/10 text-ink'
                : 'border-memphis-coral bg-memphis-coral/10 text-memphis-coral'">
              <p>{{ saveResult.ok ? '✅' : '❌' }} {{ saveResult.message }}</p>
              <a v-if="saveResult.commitUrl" :href="saveResult.commitUrl" target="_blank"
                class="text-xs underline mt-1 block">查看 Commit →</a>
            </div>
          </form>
        </div>

        <!-- ── Tab: Manage Projects ── -->
        <div v-if="activeTab === 'manage'">
          <div v-if="loadingProjects" class="py-12 text-center font-mono text-sm text-ink/40">
            Loading...
          </div>
          <div v-else class="space-y-3">
            <!-- Featured 操作结果提示 -->
            <div v-if="featuredResult" class="border-[3px] px-4 py-2 font-mono text-xs"
              :class="featuredResult.ok
                ? 'border-memphis-mint bg-memphis-mint/10 text-ink'
                : 'border-memphis-coral bg-memphis-coral/10 text-memphis-coral'">
              {{ featuredResult.ok ? '✅' : '❌' }} {{ featuredResult.message }}
            </div>

            <div
              v-for="proj in existingProjects"
              :key="proj.id"
              class="flex items-center gap-4 border-[3px] border-ink px-4 py-3 bg-warm-beige
                     shadow-[3px_3px_0_0_#1A1A1A]"
            >
              <!-- Featured 状态指示 -->
              <div
                class="w-2 h-2 rounded-full flex-shrink-0"
                :class="proj.featured ? 'bg-memphis-yellow border-2 border-ink' : 'bg-ink/20'"
                :title="proj.featured ? 'Featured' : 'Not Featured'"
              ></div>

              <div class="flex-1 min-w-0">
                <div class="font-display font-bold text-sm truncate">
                  {{ typeof proj.title === 'object' ? proj.title.zh : proj.title }}
                </div>
                <div class="font-mono text-[10px] text-ink/40">{{ proj.id }} · {{ proj.date }}</div>
              </div>

              <div class="flex gap-2 flex-shrink-0">
                <!-- ★ Featured 快速切换 -->
                <button
                  :title="proj.featured ? '取消精选' : '设为精选'"
                  :disabled="togglingFeatured === proj.id"
                  class="px-3 py-1.5 border-2 border-ink font-mono text-[10px] transition-colors
                         disabled:opacity-40 disabled:pointer-events-none"
                  :class="proj.featured
                    ? 'bg-memphis-yellow text-ink hover:bg-warm-white'
                    : 'bg-warm-white text-ink/50 hover:bg-memphis-yellow hover:text-ink'"
                  @click="toggleFeatured(proj)"
                >
                  {{ togglingFeatured === proj.id ? '...' : (proj.featured ? '★ ON' : '☆ OFF') }}
                </button>

                <button
                  class="px-3 py-1.5 border-2 border-ink font-mono text-[10px] bg-memphis-yellow
                         hover:shadow-[2px_2px_0_0_#1A1A1A] transition-shadow"
                  @click="editProject(proj)"
                >EDIT</button>
                <button
                  class="px-3 py-1.5 border-2 border-ink font-mono text-[10px] bg-warm-white
                         text-memphis-coral hover:bg-memphis-coral hover:text-warm-white transition-colors"
                  @click="deleteProject(proj.id)"
                >DEL</button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { fetchProjects, fetchProjectContent } from '@/api/projectService'
import {
  adminLogin,
  adminLogout,
  isAdminLoggedIn,
  createAdminProject,
  updateAdminProject,
  deleteAdminProject,
  type AdminProjectPayload,
} from '@/api/adminService'
import { ADMIN_AUTH_EXPIRED_EVENT } from '@/api/http'
import type { Project, ProjectLocation } from '@/types/project'

interface CityPreset {
  label: string
  name: string
  lat: number
  lng: number
}

const CITY_PRESETS: CityPreset[] = [
  { label: 'Shenzhen',  name: 'Shenzhen, CN',  lat: 22.5431, lng: 114.0579 },
  { label: 'Hong Kong', name: 'Hong Kong, HK', lat: 22.3193, lng: 114.1694 },
  { label: 'Shanghai',  name: 'Shanghai, CN',  lat: 31.2304, lng: 121.4737 },
  { label: 'Tokyo',     name: 'Tokyo, JP',     lat: 35.6762, lng: 139.6503 },
  { label: 'Dubai',     name: 'Dubai, AE',     lat: 25.2048, lng: 55.2708  },
  { label: 'Oxford',    name: 'Oxford, UK',    lat: 51.7520, lng: -1.2577  },
]

// ── Auth state (JWT in sessionStorage) ───────────────────────────────────────
const authed        = ref(isAdminLoggedIn())
const passwordInput = ref('')
const loginError    = ref('')
const loggingIn     = ref(false)

async function doLogin() {
  loggingIn.value = true
  loginError.value = ''
  try {
    await adminLogin(passwordInput.value)
    authed.value = true
    passwordInput.value = ''
    await loadProjects()
  } catch (err: any) {
    loginError.value = err?.message || '密码错误或服务不可用'
  } finally {
    loggingIn.value = false
  }
}

function handleAuthExpired() {
  authed.value = false
  loginError.value = '登录态已过期，请重新登录'
}

// ── Admin state ─────────────────────────────────────────────────────────────
const activeTab = ref<'add' | 'edit' | 'manage'>('add')
const tabs = [
  { key: 'add', label: '+ New Project' },
  { key: 'manage', label: '✎ Manage' },
]

// ── Form ─────────────────────────────────────────────────────────────────────
const form = reactive({
  id: '',
  date: '',
  title_zh: '',
  title_en: '',
  subtitle_zh: '',
  subtitle_en: '',
  desc_zh: '',
  desc_en: '',
  tagsRaw: '',
  cover: '',
  location_name: '',
  location_lat: '' as string | number,
  location_lng: '' as string | number,
  markdown: '',
  featured: false,
})

function applyCityPreset(preset: CityPreset) {
  form.location_name = preset.name
  form.location_lat = preset.lat
  form.location_lng = preset.lng
}

function clearLocation() {
  form.location_name = ''
  form.location_lat = ''
  form.location_lng = ''
}

function buildLocationPayload(): ProjectLocation | undefined {
  const latStr = String(form.location_lat).trim()
  const lngStr = String(form.location_lng).trim()
  if (latStr === '' && lngStr === '') {
    return undefined
  }
  const lat = Number(latStr)
  const lng = Number(lngStr)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error('经纬度必须为有效数字')
  }
  return {
    name: form.location_name.trim(),
    lat,
    lng,
  }
}

function clearFormState() {
  form.id = ''
  form.date = ''
  form.title_zh = ''
  form.title_en = ''
  form.subtitle_zh = ''
  form.subtitle_en = ''
  form.desc_zh = ''
  form.desc_en = ''
  form.tagsRaw = ''
  form.cover = ''
  form.location_name = ''
  form.location_lat = ''
  form.location_lng = ''
  form.markdown = ''
  form.featured = false
  saveResult.value = null
}

const saving = ref(false)
const saveResult = ref<{ ok: boolean; message: string; commitUrl?: string } | null>(null)

// ── Projects management ──────────────────────────────────────────────────────
interface BilingualProjectRow extends Project {
  title_en?: string
  subtitle_en?: string
  description_en?: string
}

const existingProjects = ref<BilingualProjectRow[]>([])
const loadingProjects = ref(false)

async function loadProjects() {
  loadingProjects.value = true
  try {
    const [zhList, enList] = await Promise.all([
      fetchProjects({ lang: 'zh' }),
      fetchProjects({ lang: 'en' }),
    ])
    const enMap = new Map(enList.map(p => [p.id, p]))
    existingProjects.value = zhList.map(p => {
      const en = enMap.get(p.id)
      return {
        ...p,
        title_en: en?.title ?? p.title,
        subtitle_en: en?.subtitle ?? p.subtitle,
        description_en: en?.description ?? p.description,
      }
    })
  } catch {
    existingProjects.value = []
  } finally {
    loadingProjects.value = false
  }
}

// ── Featured 实时切换 ──────────────────────────────────────────────────────────
const togglingFeatured = ref<string | null>(null)
const featuredResult = ref<{ ok: boolean; message: string } | null>(null)
let featuredResultTimer: ReturnType<typeof setTimeout> | null = null

async function toggleFeatured(proj: BilingualProjectRow) {
  togglingFeatured.value = proj.id
  featuredResult.value = null

  const newFeatured = !proj.featured

  try {
    await updateAdminProject(proj.id, { featured: newFeatured })
    existingProjects.value = existingProjects.value.map(p =>
      p.id === proj.id ? { ...p, featured: newFeatured } : p
    )
    featuredResult.value = {
      ok: true,
      message: `✓「${proj.title}」已${newFeatured ? '设为' : '取消'}精选（已实时写入数据库）`,
    }
  } catch (err: any) {
    featuredResult.value = {
      ok: false,
      message: err?.message || '切换精选失败',
    }
  } finally {
    togglingFeatured.value = null
    if (featuredResultTimer) clearTimeout(featuredResultTimer)
    featuredResultTimer = setTimeout(() => { featuredResult.value = null }, 3000)
  }
}

// ── Submit / Save ────────────────────────────────────────────────────────────
async function submitProject() {
  saving.value = true
  saveResult.value = null

  try {
    const tags = form.tagsRaw.split(',').map(t => t.trim()).filter(Boolean)
    const location = buildLocationPayload()

    const payload: AdminProjectPayload = {
      id: form.id.trim(),
      title_zh: form.title_zh.trim(),
      title_en: form.title_en.trim(),
      subtitle_zh: form.subtitle_zh.trim(),
      subtitle_en: form.subtitle_en.trim(),
      description_zh: form.desc_zh.trim(),
      description_en: form.desc_en.trim(),
      tags,
      cover_url: form.cover.trim(),
      content_type: 'markdown',
      featured: form.featured,
      date: form.date.trim(),
      ...(location ? { location } : {}),
      ...(form.markdown.trim() ? { content_zh: form.markdown } : {}),
    }

    if (activeTab.value === 'edit') {
      await updateAdminProject(form.id.trim(), payload)
      saveResult.value = {
        ok: true,
        message: '项目已更新并实时生效！',
      }
    } else {
      await createAdminProject(payload)
      saveResult.value = {
        ok: true,
        message: '项目已发布并实时生效！',
      }
      clearFormState()
    }

    await loadProjects()
  } catch (err: any) {
    saveResult.value = { ok: false, message: err?.message || '保存失败' }
  } finally {
    saving.value = false
  }
}

// ── Edit / Delete ─────────────────────────────────────────────────────────────
async function editProject(proj: BilingualProjectRow) {
  activeTab.value = 'edit'
  form.id = proj.id
  form.date = proj.date ?? ''
  form.title_zh = proj.title
  form.title_en = proj.title_en ?? proj.title
  form.subtitle_zh = proj.subtitle ?? ''
  form.subtitle_en = proj.subtitle_en ?? proj.subtitle ?? ''
  form.desc_zh = proj.description ?? ''
  form.desc_en = proj.description_en ?? proj.description ?? ''
  form.tagsRaw = (proj.tags ?? []).join(', ')
  form.cover = proj.cover ?? ''
  form.location_name = proj.location?.name ?? ''
  form.location_lat = proj.location?.lat ?? ''
  form.location_lng = proj.location?.lng ?? ''
  form.featured = proj.featured ?? false
  form.markdown = ''
  saveResult.value = null
  window.scrollTo({ top: 0, behavior: 'smooth' })

  try {
    form.markdown = await fetchProjectContent(proj.id, 'zh')
  } catch {
    // 暂无正文时留空
  }
}

function cancelEdit() {
  activeTab.value = 'manage'
  clearFormState()
}

async function deleteProject(id: string) {
  if (!confirm(`确定删除项目「${id}」？此操作将立即从数据库删除！`)) return
  saving.value = true
  try {
    await deleteAdminProject(id)
    existingProjects.value = existingProjects.value.filter(p => p.id !== id)
  } catch (err: any) {
    alert('删除失败：' + (err?.message || '未知错误'))
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  window.addEventListener(ADMIN_AUTH_EXPIRED_EVENT, handleAuthExpired)
  if (authed.value) {
    loadProjects()
  }
})

onUnmounted(() => {
  window.removeEventListener(ADMIN_AUTH_EXPIRED_EVENT, handleAuthExpired)
  if (featuredResultTimer) clearTimeout(featuredResultTimer)
})

// 保留登出函数以备后续顶部栏调用
void adminLogout
</script>

<style scoped>
/* Admin input base styles (PurgeCSS safe via @apply equivalent) */
.admin-label {
  @apply block font-mono text-xs font-bold uppercase tracking-widest text-ink mb-2;
}
.admin-input {
  @apply w-full border-[3px] border-ink bg-warm-white px-4 py-2.5
         font-sans text-sm text-ink placeholder-ink/30
         focus:outline-none focus:shadow-[4px_4px_0_0_#2979FF]
         transition-shadow duration-150;
}
</style>
