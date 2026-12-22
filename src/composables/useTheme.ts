// src/composables/useTheme.ts
// 正交双维度主题状态：appearance (light/dark via :root.dark) × skin (default/christmas via :root[data-theme])
import { ref, computed } from 'vue'
import {
  fetchGlobalSiteTheme,
  updateGlobalSiteTheme,
  isValidSiteSkin,
  type SiteSkin,
  type SiteThemeSettings,
} from '@/api/settingsService'

export const THEME_KEY = 'haoyuan-theme'
export const GLOBAL_SKIN_CACHE_KEY = 'haoyuan-global-skin-cache'
export const SKIN_OVERRIDE_KEY = 'haoyuan-skin-override'

interface SkinOverride {
  skin: SiteSkin
  baseGlobal: SiteSkin
}

const isDark = ref(false)
const globalSkin = ref<SiteSkin>('default')
const globalUpdatedAt = ref('')
const localOverride = ref<SkinOverride | null>(null)
const syncingGlobal = ref(false)
const savingGlobal = ref(false)

let initialized = false

const activeSkin = computed<SiteSkin>(() => {
  if (localOverride.value && localOverride.value.baseGlobal === globalSkin.value) {
    return localOverride.value.skin
  }
  return globalSkin.value
})

const isChristmas = computed(() => activeSkin.value === 'christmas')

const isUsingLocalOverride = computed(() =>
  Boolean(
    localOverride.value &&
      localOverride.value.baseGlobal === globalSkin.value &&
      localOverride.value.skin !== globalSkin.value
  )
)

function applyAppearanceToDom(dark: boolean): void {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', dark)
  }
}

function applySkinToDom(skin: SiteSkin): void {
  if (typeof document === 'undefined') return
  if (skin === 'default') {
    document.documentElement.removeAttribute('data-theme')
  } else {
    document.documentElement.setAttribute('data-theme', skin)
  }
}

function readStoredOverride(): SkinOverride | null {
  try {
    const raw = localStorage.getItem(SKIN_OVERRIDE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      parsed &&
      typeof parsed === 'object' &&
      isValidSiteSkin(parsed.skin) &&
      isValidSiteSkin(parsed.baseGlobal)
    ) {
      return { skin: parsed.skin, baseGlobal: parsed.baseGlobal }
    }
  } catch {
    // ignore corrupted storage
  }
  return null
}

function clearLocalOverrideStorage(): void {
  localOverride.value = null
  try {
    localStorage.removeItem(SKIN_OVERRIDE_KEY)
  } catch {
    // ignore
  }
}

async function syncGlobalSkin(): Promise<void> {
  if (syncingGlobal.value) return
  syncingGlobal.value = true
  try {
    const remote = await fetchGlobalSiteTheme()
    if (!remote) return
    const fetchedSkin = remote.theme
    globalSkin.value = fetchedSkin
    globalUpdatedAt.value = remote.updated_at || ''
    try {
      localStorage.setItem(GLOBAL_SKIN_CACHE_KEY, fetchedSkin)
    } catch {
      // ignore
    }
    // 管理员切换全局主题后，自动清理访客基于旧全局状态的本地覆盖，确保全局开关立即生效
    if (localOverride.value && localOverride.value.baseGlobal !== fetchedSkin) {
      clearLocalOverrideStorage()
    }
    applySkinToDom(activeSkin.value)
  } catch {
    // 后端不可用或纯静态模式下静默回退
  } finally {
    syncingGlobal.value = false
  }
}

function initTheme(): void {
  if (initialized) return
  initialized = true

  try {
    const savedAppearance = localStorage.getItem(THEME_KEY)
    if (savedAppearance === 'dark' || savedAppearance === 'light') {
      isDark.value = savedAppearance === 'dark'
    } else if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ) {
      isDark.value = true
    }

    const cachedGlobal = localStorage.getItem(GLOBAL_SKIN_CACHE_KEY)
    if (isValidSiteSkin(cachedGlobal)) {
      globalSkin.value = cachedGlobal
    }
    localOverride.value = readStoredOverride()
  } catch {
    // ignore storage errors
  }

  applyAppearanceToDom(isDark.value)
  applySkinToDom(activeSkin.value)
  void syncGlobalSkin()
}

function toggleTheme(): void {
  const next = !isDark.value
  isDark.value = next
  applyAppearanceToDom(next)
  try {
    localStorage.setItem(THEME_KEY, next ? 'dark' : 'light')
  } catch {
    // ignore
  }
}

function toggleChristmas(): void {
  const next: SiteSkin = activeSkin.value === 'christmas' ? 'default' : 'christmas'
  if (next === globalSkin.value) {
    clearLocalOverrideStorage()
  } else {
    const override: SkinOverride = { skin: next, baseGlobal: globalSkin.value }
    localOverride.value = override
    try {
      localStorage.setItem(SKIN_OVERRIDE_KEY, JSON.stringify(override))
    } catch {
      // ignore
    }
  }
  applySkinToDom(activeSkin.value)
}

function resetLocalOverride(): void {
  clearLocalOverrideStorage()
  applySkinToDom(activeSkin.value)
}

async function saveGlobalSkin(skin: SiteSkin): Promise<SiteThemeSettings> {
  savingGlobal.value = true
  try {
    const updated = await updateGlobalSiteTheme(skin)
    globalSkin.value = updated.theme
    globalUpdatedAt.value = updated.updated_at || ''
    try {
      localStorage.setItem(GLOBAL_SKIN_CACHE_KEY, updated.theme)
    } catch {
      // ignore
    }
    clearLocalOverrideStorage()
    applySkinToDom(activeSkin.value)
    return updated
  } finally {
    savingGlobal.value = false
  }
}

export function useTheme() {
  return {
    isDark,
    globalSkin,
    globalUpdatedAt,
    activeSkin,
    isChristmas,
    isUsingLocalOverride,
    syncingGlobal,
    savingGlobal,
    initTheme,
    syncGlobalSkin,
    toggleTheme,
    toggleChristmas,
    resetLocalOverride,
    saveGlobalSkin,
  }
}
