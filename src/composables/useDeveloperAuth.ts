// src/composables/useDeveloperAuth.ts
// 全局开发者登录态管理 — 启动时自动通过 /api/v1/admin/me 校验会话有效性
import { ref } from 'vue'
import { adminLogin, adminLogout, fetchMe, loginWithGoogle } from '@/api/adminService'
import { ADMIN_AUTH_EXPIRED_EVENT, getAdminToken } from '@/api/http'

const isDeveloper = ref(false)
const username = ref('')
const token = ref<string | null>(getAdminToken())
const expiresAt = ref('')
const showLoginModal = ref(false)
const checking = ref(false)

let initialized = false

function clearState() {
  isDeveloper.value = false
  username.value = ''
  token.value = null
  expiresAt.value = ''
}

async function initAuth(): Promise<void> {
  if (initialized) return
  initialized = true

  if (typeof window !== 'undefined') {
    window.addEventListener(ADMIN_AUTH_EXPIRED_EVENT, () => {
      clearState()
    })
  }

  const existing = getAdminToken()
  if (!existing) {
    clearState()
    return
  }

  checking.value = true
  try {
    const me = await fetchMe()
    if (me?.authenticated) {
      isDeveloper.value = true
      username.value = me.username || 'haoyuan'
      expiresAt.value = me.expires_at || ''
      token.value = existing
    } else {
      adminLogout()
      clearState()
    }
  } catch {
    adminLogout()
    clearState()
  } finally {
    checking.value = false
  }
}

async function loginDeveloper(user: string, password: string): Promise<void> {
  const res = await adminLogin(password, user)
  token.value = res.token
  username.value = res.username || user || 'haoyuan'
  isDeveloper.value = true
  showLoginModal.value = false
}

async function loginDeveloperWithGoogle(credential: string): Promise<void> {
  const res = await loginWithGoogle(credential)
  token.value = res.token
  username.value = res.username || 'haoyuan'
  isDeveloper.value = true
  showLoginModal.value = false
}

function logoutDeveloper(): void {
  adminLogout()
  clearState()
}

function openLoginModal(): void {
  showLoginModal.value = true
}

function closeLoginModal(): void {
  showLoginModal.value = false
}

export function useDeveloperAuth() {
  return {
    isDeveloper,
    username,
    token,
    expiresAt,
    showLoginModal,
    checking,
    initAuth,
    loginDeveloper,
    loginDeveloperWithGoogle,
    logoutDeveloper,
    openLoginModal,
    closeLoginModal,
  }
}
