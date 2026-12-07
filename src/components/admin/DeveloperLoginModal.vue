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

          <form class="space-y-4" @submit.prevent="onSubmit">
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

            <p v-if="errorMsg" class="font-mono text-xs px-3 py-2 rounded-xl" style="background: var(--accent-soft); color: var(--accent);">
              ⚠ {{ errorMsg }}
            </p>

            <button
              type="submit"
              :disabled="submitting"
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
import { ref, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDeveloperAuth } from '@/composables/useDeveloperAuth'

const { locale } = useI18n()
const { showLoginModal, closeLoginModal, loginDeveloper } = useDeveloperAuth()

const usernameInput = ref('haoyuan')
const passwordInput = ref('')
const errorMsg = ref('')
const submitting = ref(false)
const passwordEl = ref<HTMLInputElement | null>(null)

watch(showLoginModal, async (open) => {
  if (open) {
    errorMsg.value = ''
    passwordInput.value = ''
    await nextTick()
    passwordEl.value?.focus()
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
