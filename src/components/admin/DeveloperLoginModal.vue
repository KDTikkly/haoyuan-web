<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="showLoginModal"
        class="fixed inset-0 z-[300] flex items-center justify-center p-4"
        style="background: rgba(20, 20, 19, 0.55); backdrop-filter: blur(8px);"
        @click.self="closeLoginModal"
      >
        <div class="glass-surface rounded-3xl w-full max-w-md p-6 sm:p-8 relative">
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center gap-2.5">
              <span class="glass-pill active px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider">
                <span class="w-1.5 h-1.5 rounded-full" style="background: var(--accent);"></span>
                DEV ACCESS
              </span>
            </div>
            <button
              type="button"
              class="glass-pill w-8 h-8 justify-center font-mono text-xs"
              aria-label="Close"
              @click="closeLoginModal"
            >✕</button>
          </div>

          <h2 class="font-display font-bold text-2xl mb-1" style="color: var(--text-primary);">
            {{ locale === 'en' ? 'Developer Login' : '开发者登录' }}
          </h2>
          <p class="font-mono text-xs mb-6" style="color: var(--text-muted);">
            {{ locale === 'en'
              ? 'Sign in with your developer account to edit projects & experiences live.'
              : '登录开发者账号后，可在页面内直接可视化维护项目与个人经历。' }}
          </p>

          <!-- Primary Entry: Google Identity Services (Admin) -->
          <div v-if="isGoogleAuthEnabled" class="mb-5">
            <p
              class="font-mono text-[11px] font-semibold uppercase tracking-wider mb-2.5 text-center"
              style="color: var(--text-secondary);"
            >
              {{ locale === 'en' ? 'Sign in with Google (Admin)' : '使用 Google 账号登录（Admin）' }}
            </p>
            <div class="relative flex flex-col items-center justify-center min-h-[44px]">
              <div
                ref="googleBtnRef"
                class="w-full flex justify-center transition-opacity"
                :class="googleBusy ? 'opacity-50 pointer-events-none' : 'opacity-100'"
              />
              <span
                v-if="googleLoading"
                class="font-mono text-[11px] mt-1"
                style="color: var(--text-muted);"
              >
                {{ locale === 'en' ? 'Loading Google Sign-In...' : '正在加载 Google 登录...' }}
              </span>
              <span
                v-else-if="googleBusy"
                class="font-mono text-[11px] mt-2"
                style="color: var(--accent);"
              >
                {{ locale === 'en' ? 'Verifying Google account...' : '正在验证 Google 管理员身份...' }}
              </span>
            </div>
          </div>

          <!-- Soft Divider + Collapsible Password Fallback Toggle -->
          <div v-if="isGoogleAuthEnabled" class="flex items-center gap-3 my-4">
            <span class="flex-1 h-px" style="background: var(--border-glass);"></span>
            <button
              type="button"
              class="font-mono text-[11px] px-2 py-0.5 rounded-lg transition-colors hover:opacity-100 opacity-75"
              style="color: var(--text-muted);"
              @click="togglePasswordForm"
            >
              {{ locale === 'en' ? 'Or sign in with password' : '或使用账号密码登录' }}
              <span class="ml-1 inline-block text-[10px]">{{ showPasswordForm ? '▲' : '▼' }}</span>
            </button>
            <span class="flex-1 h-px" style="background: var(--border-glass);"></span>
          </div>

          <!-- Error Banner (shared for Google & Password login) -->
          <p
            v-if="errorMsg"
            class="font-mono text-xs px-3 py-2 rounded-xl mb-4"
            style="background: var(--accent-soft); color: var(--accent);"
          >
            ⚠ {{ errorMsg }}
          </p>

          <!-- Fallback Username / Password Form -->
          <form
            v-if="!isGoogleAuthEnabled || showPasswordForm"
            class="space-y-4"
            @submit.prevent="onSubmit"
          >
            <div>
              <label class="block font-mono text-[11px] font-semibold uppercase tracking-wider mb-1.5" style="color: var(--text-secondary);">
                Username
              </label>
              <input
                v-model="usernameInput"
                type="text"
                required
                autocomplete="username"
                placeholder="haoyuan"
                class="w-full rounded-xl border px-3.5 py-2.5 font-mono text-sm outline-none transition-colors"
                style="background: var(--bg-glass); border-color: var(--border-glass); color: var(--text-primary);"
              />
            </div>

            <div>
              <label class="block font-mono text-[11px] font-semibold uppercase tracking-wider mb-1.5" style="color: var(--text-secondary);">
                Password
              </label>
              <input
                ref="passwordEl"
                v-model="passwordInput"
                type="password"
                required
                autocomplete="current-password"
                placeholder="••••••••"
                class="w-full rounded-xl border px-3.5 py-2.5 font-mono text-sm outline-none transition-colors"
                style="background: var(--bg-glass); border-color: var(--border-glass); color: var(--text-primary);"
              />
            </div>

            <button
              type="submit"
              :disabled="submitting || googleBusy"
              class="w-full rounded-xl py-2.5 font-mono text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50"
              style="background: var(--accent); color: #FAF9F6;"
            >
              {{ submitting
                ? (locale === 'en' ? 'Authenticating...' : '验证中...')
                : (locale === 'en' ? 'Enter Dev Mode' : '进入开发者模式') }}
            </button>
          </form>

          <p class="mt-4 text-center font-mono text-[10px]" style="color: var(--text-muted);">
            Shortcut: Ctrl+Shift+L / Cmd+Shift+L
          </p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { ApiError } from '@/api/http'
import { useDeveloperAuth } from '@/composables/useDeveloperAuth'
import { useGoogleAuth } from '@/composables/useGoogleAuth'

const { locale } = useI18n()
const {
  showLoginModal,
  closeLoginModal,
  loginDeveloper,
  loginDeveloperWithGoogle,
} = useDeveloperAuth()
const { isGoogleAuthEnabled, renderGoogleSignInButton } = useGoogleAuth()

const usernameInput = ref('haoyuan')
const passwordInput = ref('')
const errorMsg = ref('')
const submitting = ref(false)
const googleLoading = ref(false)
const googleBusy = ref(false)
const showPasswordForm = ref(!isGoogleAuthEnabled)
const passwordEl = ref<HTMLInputElement | null>(null)
const googleBtnRef = ref<HTMLElement | null>(null)

let themeObserver: MutationObserver | null = null

function readIsDark(): boolean {
  if (typeof document === 'undefined') return false
  return document.documentElement.classList.contains('dark')
}

function stopThemeObserver() {
  if (themeObserver) {
    themeObserver.disconnect()
    themeObserver = null
  }
}

async function handleGoogleCredential(credential: string) {
  googleBusy.value = true
  errorMsg.value = ''
  try {
    await loginDeveloperWithGoogle(credential)
  } catch (err: any) {
    const status = err instanceof ApiError ? err.status : err?.status
    if (status === 403) {
      errorMsg.value =
        locale.value === 'en'
          ? 'This Google account does not have administrator privileges.'
          : '该 Google 账号无管理员权限'
    } else if (status === 401) {
      errorMsg.value =
        locale.value === 'en'
          ? 'Google credential verification failed, please try again.'
          : 'Google 登录凭证校验失败，请重试'
    } else if (status === 429) {
      errorMsg.value =
        locale.value === 'en'
          ? 'Too many login attempts, please try again later.'
          : '登录尝试过于频繁，请稍后再试'
    } else if (status === 503) {
      errorMsg.value =
        locale.value === 'en'
          ? 'Google login is not configured on the server.'
          : '服务端暂未配置 Google 登录'
    } else {
      errorMsg.value =
        err?.message ||
        (locale.value === 'en'
          ? 'Google login failed, please try again.'
          : 'Google 登录失败，请重试')
    }
  } finally {
    googleBusy.value = false
  }
}

async function mountGoogleButton() {
  if (!isGoogleAuthEnabled || !showLoginModal.value) return
  await nextTick()
  const container = googleBtnRef.value
  if (!container) return

  googleLoading.value = true
  try {
    await renderGoogleSignInButton(container, {
      isDark: readIsDark(),
      locale: locale.value,
      onCredential: (credential) => {
        void handleGoogleCredential(credential)
      },
      onError: () => {
        errorMsg.value =
          locale.value === 'en'
            ? 'Google credential verification failed, please try again.'
            : 'Google 登录凭证校验失败，请重试'
      },
    })
  } catch {
    errorMsg.value =
      locale.value === 'en'
        ? 'Failed to load Google Sign-In. You can use password login below.'
        : 'Google 登录脚本加载失败，可使用下方账号密码登录'
    showPasswordForm.value = true
  } finally {
    googleLoading.value = false
  }
}

async function togglePasswordForm() {
  showPasswordForm.value = !showPasswordForm.value
  if (showPasswordForm.value) {
    await nextTick()
    passwordEl.value?.focus()
  }
}

watch(showLoginModal, async (open) => {
  if (open) {
    errorMsg.value = ''
    passwordInput.value = ''
    showPasswordForm.value = !isGoogleAuthEnabled
    await nextTick()
    if (isGoogleAuthEnabled) {
      void mountGoogleButton()
      if (typeof MutationObserver !== 'undefined') {
        stopThemeObserver()
        let lastDark = readIsDark()
        themeObserver = new MutationObserver(() => {
          const nextDark = readIsDark()
          if (nextDark !== lastDark) {
            lastDark = nextDark
            void mountGoogleButton()
          }
        })
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['class'],
        })
      }
    } else {
      passwordEl.value?.focus()
    }
  } else {
    stopThemeObserver()
  }
})

watch(locale, () => {
  if (showLoginModal.value && isGoogleAuthEnabled) {
    void mountGoogleButton()
  }
})

async function onSubmit() {
  submitting.value = true
  errorMsg.value = ''
  try {
    await loginDeveloper(usernameInput.value.trim(), passwordInput.value)
    passwordInput.value = ''
  } catch (err: any) {
    errorMsg.value = err?.message || (locale.value === 'en' ? 'Invalid credentials' : '用户名或密码错误')
  } finally {
    submitting.value = false
  }
}

onUnmounted(() => {
  stopThemeObserver()
})
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
