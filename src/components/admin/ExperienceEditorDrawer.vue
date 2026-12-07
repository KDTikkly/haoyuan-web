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
                {{ isEdit ? 'EDIT EXPERIENCE' : 'NEW EXPERIENCE' }}
              </span>
              <h2 class="font-display font-bold text-2xl" style="color: var(--text-primary);">
                {{ isEdit ? (form.org_zh || form.id) : (locale === 'en' ? 'Add Experience' : '新增个人经历') }}
              </h2>
            </div>
            <button
              type="button"
              class="glass-pill w-9 h-9 justify-center font-mono text-xs"
              @click="$emit('close')"
            >✕</button>
          </div>

          <form class="space-y-5 flex-1" @submit.prevent="onSave">
            <!-- Category Radio Pills -->
            <div>
              <label class="field-label">CATEGORY *</label>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="cat in CATEGORIES"
                  :key="cat.key"
                  type="button"
                  class="glass-pill px-3.5 py-1.5 font-mono text-xs font-semibold uppercase"
                  :class="{ active: form.category === cat.key }"
                  @click="form.category = cat.key"
                >
                  {{ locale === 'en' ? cat.en : cat.zh }}
                </button>
              </div>
            </div>

            <!-- Slug ID + Sort Order -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="field-label">SLUG ID *</label>
                <input
                  v-model="form.id"
                  type="text"
                  required
                  :readonly="isEdit"
                  placeholder="sztu-undergrad"
                  class="field-input"
                  :class="{ 'opacity-60 cursor-not-allowed': isEdit }"
                />
              </div>
              <div>
                <label class="field-label">SORT ORDER</label>
                <input v-model.number="form.sort_order" type="number" class="field-input tabular-nums" />
              </div>
            </div>

            <!-- Bilingual Org -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="field-label">ORGANIZATION (ZH) *</label>
                <input v-model="form.org_zh" type="text" required placeholder="机构 / 学校 / 公司" class="field-input" />
              </div>
              <div>
                <label class="field-label">ORGANIZATION (EN)</label>
                <input v-model="form.org_en" type="text" placeholder="Organization Name" class="field-input" />
              </div>
            </div>

            <!-- Bilingual Role / Degree -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="field-label">ROLE / DEGREE (ZH) *</label>
                <input v-model="form.role_zh" type="text" required placeholder="职位 / 学位" class="field-input" />
              </div>
              <div>
                <label class="field-label">ROLE / DEGREE (EN)</label>
                <input v-model="form.role_en" type="text" placeholder="Role / Degree" class="field-input" />
              </div>
            </div>

            <!-- Start / End Date + Present Checkbox -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label class="field-label">START (YYYY-MM) *</label>
                <input v-model="form.start_date" type="text" required placeholder="2025-09" class="field-input tabular-nums" />
              </div>
              <div>
                <label class="field-label">END (YYYY-MM)</label>
                <input
                  v-model="form.end_date"
                  type="text"
                  :disabled="isPresent"
                  placeholder="2026-06"
                  class="field-input tabular-nums"
                  :class="{ 'opacity-50': isPresent }"
                />
              </div>
              <label class="flex items-center gap-2 pb-2.5 cursor-pointer select-none font-mono text-xs" style="color: var(--text-primary);">
                <input v-model="isPresent" type="checkbox" class="accent-[#D97757] w-4 h-4 rounded" />
                <span>{{ locale === 'en' ? 'Present' : '至今 (Present)' }}</span>
              </label>
            </div>

            <!-- Location & Optional Coordinates -->
            <div class="rounded-2xl border p-4 space-y-3" style="border-color: var(--border-glass); background: var(--bg-glass);">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <label class="field-label !mb-0">LOCATION &amp; COORDINATES (可选)</label>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="preset in CITY_PRESETS"
                    :key="preset.en"
                    type="button"
                    class="glass-pill px-2.5 py-0.5 font-mono text-[10px] font-semibold"
                    @click="applyCityPreset(preset)"
                  >{{ preset.label }}</button>
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input v-model="form.location_zh" type="text" placeholder="地点（中文，如 深圳）" class="field-input" />
                <input v-model="form.location_en" type="text" placeholder="Location (EN, e.g. Shenzhen, CN)" class="field-input" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <input v-model="form.lat" type="number" step="any" placeholder="Lat (optional)" class="field-input tabular-nums" />
                <input v-model="form.lng" type="number" step="any" placeholder="Lng (optional)" class="field-input tabular-nums" />
              </div>
            </div>

            <!-- Bilingual Summary -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="field-label">SUMMARY (ZH)</label>
                <textarea v-model="form.summary_zh" rows="3" class="field-input resize-y" />
              </div>
              <div>
                <label class="field-label">SUMMARY (EN)</label>
                <textarea v-model="form.summary_en" rows="3" class="field-input resize-y" />
              </div>
            </div>

            <!-- Dynamic Highlights List Editor (Zero JSON) -->
            <div class="rounded-2xl border p-4 space-y-3" style="border-color: var(--border-glass);">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-1.5">
                  <button
                    type="button"
                    class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
                    :class="{ active: hlLang === 'zh' }"
                    @click="hlLang = 'zh'"
                  >Highlights (ZH)</button>
                  <button
                    type="button"
                    class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold"
                    :class="{ active: hlLang === 'en' }"
                    @click="hlLang = 'en'"
                  >Highlights (EN)</button>
                </div>
                <button
                  type="button"
                  class="glass-pill active px-3 py-1 font-mono text-[11px] font-semibold"
                  @click="addHighlight"
                >+ Add Item</button>
              </div>

              <div class="space-y-2">
                <div
                  v-for="(_, idx) in activeHighlights"
                  :key="idx"
                  class="flex items-center gap-2"
                >
                  <input
                    v-model="activeHighlights[idx]"
                    type="text"
                    placeholder="输入关键成果或亮点..."
                    class="field-input flex-1"
                  />
                  <button
                    type="button"
                    class="glass-pill w-8 h-8 justify-center font-mono text-xs flex-shrink-0"
                    @click="removeHighlight(idx)"
                  >✕</button>
                </div>
                <p v-if="activeHighlights.length === 0" class="font-mono text-[11px]" style="color: var(--text-muted);">
                  暂无要点，点击右上角「+ Add Item」可视化添加
                </p>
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
                  <button type="button" class="ml-1 opacity-70 hover:opacity-100" @click="form.tags.splice(idx, 1)">×</button>
                </span>
                <input
                  v-model="tagInput"
                  type="text"
                  placeholder="Add tag..."
                  class="flex-1 min-w-[100px] bg-transparent font-mono text-xs outline-none py-1"
                  style="color: var(--text-primary);"
                  @keydown.enter.prevent="commitTag"
                  @blur="commitTag"
                />
              </div>
            </div>

            <p v-if="errorMsg" class="font-mono text-xs px-3.5 py-2.5 rounded-xl" style="background: var(--accent-soft); color: var(--accent);">
              ⚠ {{ errorMsg }}
            </p>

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
                {{ saving ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Experience') }}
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
import {
  createExperience,
  updateExperience,
  type ExperienceCategory,
  type ExperienceItem,
  type ExperiencePayload,
} from '@/api/experienceService'

const CATEGORIES: Array<{ key: ExperienceCategory; zh: string; en: string }> = [
  { key: 'work',      zh: '工作 / 实习', en: 'Work'      },
  { key: 'education', zh: '教育背景',    en: 'Education' },
  { key: 'research',  zh: '科研项目',    en: 'Research'  },
  { key: 'award',     zh: '荣誉奖项',    en: 'Award'     },
]

const CITY_PRESETS = [
  { label: 'Shenzhen',  zh: '深圳', en: 'Shenzhen, CN',  lat: 22.5431, lng: 114.0579 },
  { label: 'Hong Kong', zh: '香港', en: 'Hong Kong, HK', lat: 22.3193, lng: 114.1694 },
  { label: 'Shanghai',  zh: '上海', en: 'Shanghai, CN',  lat: 31.2304, lng: 121.4737 },
  { label: 'Tokyo',     zh: '东京', en: 'Tokyo, JP',     lat: 35.6762, lng: 139.6503 },
  { label: 'Dubai',     zh: '迪拜', en: 'Dubai, AE',     lat: 25.2048, lng: 55.2708  },
  { label: 'Oxford',    zh: '牛津', en: 'Oxford, UK',    lat: 51.7520, lng: -1.2577  },
]

const props = defineProps<{
  visible: boolean
  experience?: ExperienceItem | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved'): void
}>()

const { locale } = useI18n()
const isEdit = computed(() => Boolean(props.experience?.id))

const form = reactive({
  id: '',
  category: 'work' as ExperienceCategory,
  org_zh: '',
  org_en: '',
  role_zh: '',
  role_en: '',
  location_zh: '',
  location_en: '',
  lat: '' as string | number,
  lng: '' as string | number,
  start_date: '',
  end_date: '',
  summary_zh: '',
  summary_en: '',
  highlights_zh: [] as string[],
  highlights_en: [] as string[],
  tags: [] as string[],
  sort_order: 0,
})

const isPresent = ref(true)
const hlLang = ref<'zh' | 'en'>('zh')
const tagInput = ref('')
const saving = ref(false)
const errorMsg = ref('')

const activeHighlights = computed(() =>
  hlLang.value === 'zh' ? form.highlights_zh : form.highlights_en
)

function addHighlight() {
  activeHighlights.value.push('')
}

function removeHighlight(idx: number) {
  activeHighlights.value.splice(idx, 1)
}

function commitTag() {
  const parts = tagInput.value.split(',').map((t) => t.trim()).filter(Boolean)
  for (const t of parts) {
    if (!form.tags.includes(t)) form.tags.push(t)
  }
  tagInput.value = ''
}

function applyCityPreset(p: typeof CITY_PRESETS[number]) {
  form.location_zh = p.zh
  form.location_en = p.en
  form.lat = p.lat
  form.lng = p.lng
}

function resetForm() {
  form.id = ''
  form.category = 'work'
  form.org_zh = ''
  form.org_en = ''
  form.role_zh = ''
  form.role_en = ''
  form.location_zh = ''
  form.location_en = ''
  form.lat = ''
  form.lng = ''
  form.start_date = ''
  form.end_date = ''
  form.summary_zh = ''
  form.summary_en = ''
  form.highlights_zh = []
  form.highlights_en = []
  form.tags = []
  form.sort_order = 0
  isPresent.value = true
  hlLang.value = 'zh'
  tagInput.value = ''
  errorMsg.value = ''
}

watch(
  () => [props.visible, props.experience] as const,
  ([vis, exp]) => {
    if (!vis) return
    resetForm()
    if (!exp) return

    form.id = exp.id
    form.category = exp.category
    form.org_zh = exp.org_zh || exp.org || ''
    form.org_en = exp.org_en || exp.org || ''
    form.role_zh = exp.role_zh || exp.role || ''
    form.role_en = exp.role_en || exp.role || ''
    form.location_zh = exp.location_zh || exp.location || ''
    form.location_en = exp.location_en || exp.location || ''
    form.lat = exp.lat ?? ''
    form.lng = exp.lng ?? ''
    form.start_date = exp.start_date || ''
    const isNow = !exp.end_date || exp.end_date.toLowerCase() === 'present'
    isPresent.value = isNow
    form.end_date = isNow ? '' : exp.end_date
    form.summary_zh = exp.summary_zh || exp.summary || ''
    form.summary_en = exp.summary_en || exp.summary || ''
    form.highlights_zh = [...(exp.highlights_zh ?? [])]
    form.highlights_en = [...(exp.highlights_en ?? [])]
    form.tags = [...(exp.tags ?? [])]
    form.sort_order = exp.sort_order ?? 0
  }
)

async function onSave() {
  commitTag()
  saving.value = true
  errorMsg.value = ''
  try {
    const latStr = String(form.lat).trim()
    const lngStr = String(form.lng).trim()
    let lat: number | undefined
    let lng: number | undefined
    if (latStr !== '' || lngStr !== '') {
      lat = Number(latStr)
      lng = Number(lngStr)
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        throw new Error('经纬度必须为有效数字')
      }
    }

    const payload: ExperiencePayload = {
      id: form.id.trim(),
      category: form.category,
      org_zh: form.org_zh.trim(),
      org_en: form.org_en.trim(),
      role_zh: form.role_zh.trim(),
      role_en: form.role_en.trim(),
      location_zh: form.location_zh.trim(),
      location_en: form.location_en.trim(),
      ...(lat !== undefined && lng !== undefined ? { lat, lng } : {}),
      start_date: form.start_date.trim(),
      end_date: isPresent.value ? 'present' : (form.end_date.trim() || 'present'),
      summary_zh: form.summary_zh.trim(),
      summary_en: form.summary_en.trim(),
      highlights_zh: form.highlights_zh.map((s) => s.trim()).filter(Boolean),
      highlights_en: form.highlights_en.map((s) => s.trim()).filter(Boolean),
      tags: [...form.tags],
      sort_order: Number(form.sort_order) || 0,
    }

    if (isEdit.value) {
      await updateExperience(form.id.trim(), payload)
    } else {
      await createExperience(payload)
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
