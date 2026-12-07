<template>
  <Teleport to="body">
    <Transition name="drawer-fade">
      <div
        v-if="visible"
        class="fixed inset-0 z-[280] flex justify-end"
        style="background: rgba(20, 20, 19, 0.50); backdrop-filter: blur(8px);"
        @click.self="$emit('close')"
      >
        <aside
          class="glass-surface w-full max-w-2xl h-full overflow-y-auto rounded-l-3xl p-6 sm:p-8 flex flex-col gap-6"
        >
          <!-- Header -->
          <div class="flex items-center justify-between border-b pb-4" style="border-color: var(--border-glass);">
            <div>
              <span class="glass-pill active px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase mb-1.5">
                {{ isEdit ? 'EDIT PROJECT' : 'NEW PROJECT' }}
              </span>
              <h2 class="font-display font-bold text-2xl" style="color: var(--text-primary);">
                {{ isEdit ? (form.title_zh || form.id) : (locale === 'en' ? 'Create Project' : '新建项目') }}
              </h2>
            </div>
            <button
              type="button"
              class="glass-pill w-9 h-9 justify-center font-mono text-xs"
              @click="$emit('close')"
            >✕</button>
          </div>

          <!-- Form -->
          <form class="space-y-5 flex-1" @submit.prevent="onSave">
            <!-- Slug ID + Date + Sort Order -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="field-label">SLUG ID *</label>
                <input
                  v-model="form.id"
                  type="text"
                  required
                  :readonly="isEdit"
                  placeholder="my-project"
                  class="field-input"
                  :class="{ 'opacity-60 cursor-not-allowed': isEdit }"
                />
              </div>
              <div>
                <label class="field-label">DATE (YYYY-MM)</label>
                <input v-model="form.date" type="text" placeholder="2026-12" class="field-input tabular-nums" />
              </div>
              <div>
                <label class="field-label">SORT ORDER</label>
                <input v-model.number="form.sort_order" type="number" class="field-input tabular-nums" />
              </div>
            </div>

            <!-- Bilingual Title -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="field-label">TITLE (ZH) *</label>
                <input v-model="form.title_zh" type="text" required class="field-input" />
              </div>
              <div>
                <label class="field-label">TITLE (EN) *</label>
                <input v-model="form.title_en" type="text" required class="field-input" />
              </div>
            </div>

            <!-- Bilingual Subtitle -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="field-label">SUBTITLE (ZH)</label>
                <input v-model="form.subtitle_zh" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">SUBTITLE (EN)</label>
                <input v-model="form.subtitle_en" type="text" class="field-input" />
              </div>
            </div>

            <!-- Bilingual Description -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="field-label">DESCRIPTION (ZH)</label>
                <textarea v-model="form.description_zh" rows="3" class="field-input resize-y" />
              </div>
              <div>
                <label class="field-label">DESCRIPTION (EN)</label>
                <textarea v-model="form.description_en" rows="3" class="field-input resize-y" />
              </div>
            </div>

            <!-- Cover URL + Live Thumbnail Preview -->
            <div class="space-y-2">
              <label class="field-label">COVER URL</label>
              <div class="flex flex-col sm:flex-row gap-3 items-start">
                <input
                  v-model="form.cover_url"
                  type="url"
                  placeholder="https://res.cloudinary.com/..."
                  class="field-input flex-1"
                />
                <div
                  v-if="form.cover_url"
                  class="w-28 h-16 rounded-xl overflow-hidden border flex-shrink-0"
                  style="border-color: var(--border-glass);"
                >
                  <img :src="form.cover_url" alt="Cover preview" class="w-full h-full object-cover" />
                </div>
              </div>
            </div>

            <!-- Tags Pill Input -->
            <div>
              <label class="field-label">TAGS (按回车或逗号添加)</label>
              <div
                class="flex flex-wrap items-center gap-1.5 rounded-xl border px-3 py-2"
                style="background: var(--bg-glass); border-color: var(--border-glass);"
              >
                <span
                  v-for="(tag, idx) in form.tags"
                  :key="tag"
                  class="glass-pill active px-2.5 py-0.5 font-mono text-xs"
                >
                  {{ tag }}
                  <button type="button" class="ml-1 opacity-70 hover:opacity-100" @click="removeTag(idx)">×</button>
                </span>
                <input
                  v-model="tagInput"
                  type="text"
                  placeholder="Add tag..."
                  class="flex-1 min-w-[100px] bg-transparent font-mono text-xs outline-none py-1"
                  style="color: var(--text-primary);"
                  @keydown.enter.prevent="commitTag"
                  @keydown="onTagKeydown"
                  @blur="commitTag"
                />
              </div>
            </div>

            <!-- Featured Switch -->
            <div class="flex items-center justify-between rounded-2xl border px-4 py-3" style="border-color: var(--border-glass);">
              <div>
                <p class="font-mono text-xs font-semibold uppercase tracking-wider" style="color: var(--text-primary);">Featured 精选项目</p>
                <p class="font-mono text-[11px]" style="color: var(--text-muted);">展示在首页精选区与优先高亮</p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="form.featured"
                class="w-12 h-6 rounded-full transition-colors relative p-0.5"
                :style="{ background: form.featured ? 'var(--accent)' : 'var(--border-glass)' }"
                @click="form.featured = !form.featured"
              >
                <span
                  class="block w-5 h-5 rounded-full bg-white shadow transition-transform"
                  :class="form.featured ? 'translate-x-6' : 'translate-x-0'"
                />
              </button>
            </div>

            <!-- Real Geographic Location + 6 City Presets -->
            <div class="rounded-2xl border p-4 space-y-3" style="border-color: var(--border-glass); background: var(--bg-glass);">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <label class="field-label !mb-0">LOCATION 真实地理坐标 (驱动地球锚点)</label>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="preset in CITY_PRESETS"
                    :key="preset.name"
                    type="button"
                    class="glass-pill px-2.5 py-0.5 font-mono text-[10px] font-semibold"
                    :class="{ active: form.location_name === preset.name }"
                    @click="applyCityPreset(preset)"
                  >{{ preset.label }}</button>
                  <button
                    v-if="form.location_name || form.location_lat !== '' || form.location_lng !== ''"
                    type="button"
                    class="glass-pill px-2 py-0.5 font-mono text-[10px]"
                    @click="clearLocation"
                  >CLEAR</button>
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="field-label">CITY / NAME</label>
                  <input v-model="form.location_name" type="text" placeholder="Shenzhen, CN" class="field-input" />
                </div>
                <div>
                  <label class="field-label">LAT</label>
                  <input v-model="form.location_lat" type="number" step="any" placeholder="22.5431" class="field-input tabular-nums" />
                </div>
                <div>
                  <label class="field-label">LNG</label>
                  <input v-model="form.location_lng" type="number" step="any" placeholder="114.0579" class="field-input tabular-nums" />
                </div>
              </div>
            </div>

            <!-- Bilingual Markdown Editor (ZH / EN Tabs + Live Preview) -->
            <div class="rounded-2xl border p-4 space-y-3" style="border-color: var(--border-glass);">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  <button
                    type="button"
                    class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
                    :class="{ active: mdLang === 'zh' }"
                    @click="mdLang = 'zh'"
                  >ZH Markdown</button>
                  <button
                    type="button"
                    class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
                    :class="{ active: mdLang === 'en' }"
                    @click="mdLang = 'en'"
                  >EN Markdown</button>
                </div>
                <button
                  type="button"
                  class="glass-pill px-3 py-1 font-mono text-[11px]"
                  :class="{ active: mdPreview }"
                  @click="mdPreview = !mdPreview"
                >
                  {{ mdPreview ? '✎ Edit' : '👁 Preview' }}
                </button>
              </div>

              <textarea
                v-if="!mdPreview && mdLang === 'zh'"
                v-model="form.content_zh"
                rows="10"
                placeholder="# 中文项目详情..."
                class="field-input font-mono text-xs resize-y"
              />
              <textarea
                v-else-if="!mdPreview && mdLang === 'en'"
                v-model="form.content_en"
                rows="10"
                placeholder="# English Project Details..."
                class="field-input font-mono text-xs resize-y"
              />
              <div
                v-else
                class="prose-zh rounded-xl border p-4 min-h-[200px] max-h-[340px] overflow-y-auto text-sm"
                style="border-color: var(--border-glass); background: var(--bg-glass);"
                v-html="renderedMarkdown"
              />
            </div>

            <!-- Error Banner -->
            <p v-if="errorMsg" class="font-mono text-xs px-3.5 py-2.5 rounded-xl" style="background: var(--accent-soft); color: var(--accent);">
              ⚠ {{ errorMsg }}
            </p>

            <!-- Footer Actions -->
            <div class="flex items-center justify-end gap-3 pt-2 border-t" style="border-color: var(--border-glass);">
              <button
                type="button"
                class="glass-pill px-5 py-2 font-mono text-xs font-semibold"
                @click="$emit('close')"
              >Cancel</button>
              <button
                type="submit"
                :disabled="saving"
                class="rounded-full px-6 py-2 font-mono text-xs font-bold uppercase tracking-wider disabled:opacity-50"
                style="background: var(--accent); color: #FAF9F6;"
              >
                {{ saving ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Project') }}
              </button>
            </div>
          </form>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { marked } from 'marked'
import { createAdminProject, updateAdminProject, type AdminProjectPayload } from '@/api/adminService'
import { fetchProjectById, fetchProjectContent } from '@/api/projectService'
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

const props = defineProps<{
  visible: boolean
  project?: Project | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved'): void
}>()

const { locale } = useI18n()
const isEdit = computed(() => Boolean(props.project?.id))

const form = reactive({
  id: '',
  date: '',
  sort_order: 0,
  title_zh: '',
  title_en: '',
  subtitle_zh: '',
  subtitle_en: '',
  description_zh: '',
  description_en: '',
  cover_url: '',
  tags: [] as string[],
  featured: false,
  location_name: '',
  location_lat: '' as string | number,
  location_lng: '' as string | number,
  content_zh: '',
  content_en: '',
})

const tagInput = ref('')
const mdLang = ref<'zh' | 'en'>('zh')
const mdPreview = ref(false)
const saving = ref(false)
const errorMsg = ref('')

const renderedMarkdown = computed(() => {
  const src = mdLang.value === 'zh' ? form.content_zh : form.content_en
  return marked.parse(src || '*No content yet*') as string
})

function resetForm() {
  form.id = ''
  form.date = ''
  form.sort_order = 0
  form.title_zh = ''
  form.title_en = ''
  form.subtitle_zh = ''
  form.subtitle_en = ''
  form.description_zh = ''
  form.description_en = ''
  form.cover_url = ''
  form.tags = []
  form.featured = false
  form.location_name = ''
  form.location_lat = ''
  form.location_lng = ''
  form.content_zh = ''
  form.content_en = ''
  tagInput.value = ''
  mdLang.value = 'zh'
  mdPreview.value = false
  errorMsg.value = ''
}

watch(
  () => [props.visible, props.project] as const,
  async ([vis, proj]) => {
    if (!vis) return
    resetForm()
    if (!proj) return

    form.id = proj.id
    form.date = proj.date ?? ''
    form.cover_url = proj.cover ?? ''
    form.tags = [...(proj.tags ?? [])]
    form.featured = Boolean(proj.featured)
    form.location_name = proj.location?.name ?? ''
    form.location_lat = proj.location?.lat ?? ''
    form.location_lng = proj.location?.lng ?? ''

    // Hydrate bilingual fields & markdown from backend
    const [zhRes, enRes, mdZh, mdEn] = await Promise.allSettled([
      fetchProjectById(proj.id, 'zh'),
      fetchProjectById(proj.id, 'en'),
      fetchProjectContent(proj.id, 'zh'),
      fetchProjectContent(proj.id, 'en'),
    ])
    if (zhRes.status === 'fulfilled') {
      form.title_zh = zhRes.value.title
      form.subtitle_zh = zhRes.value.subtitle
      form.description_zh = zhRes.value.description
    } else {
      form.title_zh = proj.title
      form.subtitle_zh = proj.subtitle
      form.description_zh = proj.description
    }
    if (enRes.status === 'fulfilled') {
      form.title_en = enRes.value.title
      form.subtitle_en = enRes.value.subtitle
      form.description_en = enRes.value.description
    }
    if (mdZh.status === 'fulfilled') form.content_zh = mdZh.value
    if (mdEn.status === 'fulfilled') form.content_en = mdEn.value
  }
)

function commitTag() {
  const parts = tagInput.value.split(',').map((t) => t.trim()).filter(Boolean)
  for (const t of parts) {
    if (!form.tags.includes(t)) form.tags.push(t)
  }
  tagInput.value = ''
}

function onTagKeydown(e: KeyboardEvent) {
  if (e.key === ',') {
    e.preventDefault()
    commitTag()
  }
}

function removeTag(idx: number) {
  form.tags.splice(idx, 1)
}

function applyCityPreset(p: CityPreset) {
  form.location_name = p.name
  form.location_lat = p.lat
  form.location_lng = p.lng
}

function clearLocation() {
  form.location_name = ''
  form.location_lat = ''
  form.location_lng = ''
}

function buildLocation(): ProjectLocation | undefined {
  const latStr = String(form.location_lat).trim()
  const lngStr = String(form.location_lng).trim()
  if (latStr === '' && lngStr === '') return undefined
  const lat = Number(latStr)
  const lng = Number(lngStr)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error('经纬度必须为有效数字')
  }
  return { name: form.location_name.trim(), lat, lng }
}

async function onSave() {
  commitTag()
  saving.value = true
  errorMsg.value = ''
  try {
    const location = buildLocation()
    const payload: AdminProjectPayload = {
      id: form.id.trim(),
      title_zh: form.title_zh.trim(),
      title_en: form.title_en.trim(),
      subtitle_zh: form.subtitle_zh.trim(),
      subtitle_en: form.subtitle_en.trim(),
      description_zh: form.description_zh.trim(),
      description_en: form.description_en.trim(),
      tags: [...form.tags],
      cover_url: form.cover_url.trim(),
      content_type: 'markdown',
      featured: form.featured,
      sort_order: Number(form.sort_order) || 0,
      date: form.date.trim(),
      content_zh: form.content_zh,
      content_en: form.content_en,
      ...(location ? { location } : {}),
    }

    if (isEdit.value) {
      await updateAdminProject(form.id.trim(), payload)
    } else {
      await createAdminProject(payload)
    }
    emit('saved')
    emit('close')
  } catch (err: any) {
    errorMsg.value = err?.message || '保存失败'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.field-label {
  display: block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-secondary);
  margin-bottom: 0.375rem;
}
.field-input {
  width: 100%;
  border-radius: 0.75rem;
  border: 1px solid var(--border-glass);
  background: var(--bg-glass);
  color: var(--text-primary);
  padding: 0.55rem 0.85rem;
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.15s ease;
}
.field-input:focus {
  border-color: var(--accent);
}
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.2s ease;
}
.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}
</style>
