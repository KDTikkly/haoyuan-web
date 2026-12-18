<template>
  <Teleport to="body">
    <Transition name="portal-fade">
      <div
        v-if="visible && !showCheckout"
        class="portal-overlay"
        role="dialog"
        aria-modal="true"
        :aria-label="locale === 'en' ? 'Access Portal' : '权限与解锁入口'"
        @click.self="emit('cancel')"
      >
        <div class="portal-box" :class="{ shake: isShaking }">
          <!-- ── 顶栏 ── -->
          <div class="portal-header">
            <div class="portal-badge-group">
              <span class="portal-dot" />
              <span class="portal-badge">
                {{ locale === 'en' ? 'ACCESS PORTAL' : 'PRO 权限解锁' }}
              </span>
            </div>
            <button
              type="button"
              class="portal-close"
              :aria-label="locale === 'en' ? 'Close' : '关闭'"
              @click="emit('cancel')"
            >
              ✕
            </button>
          </div>

          <!-- ── 主体 ── -->
          <div class="portal-body">
            <!-- 状态说明横幅 -->
            <div class="portal-info-banner">
              <div class="portal-info-icon" aria-hidden="true">✦</div>
              <div class="portal-info-content">
                <p class="portal-info-title">
                  {{ locale === 'en' ? 'Unlock Pro Features' : '解锁 Pro 高级权限' }}
                </p>
                <p class="portal-info-body">
                  {{
                    locale === 'en'
                      ? 'Enter an access code, or complete real on-chain Web3 (ETH / SOL / BTC) or Apple Pay / Google Pay checkout.'
                      : '输入授权码直接验证，或通过真实 Web3 多链收单（ETH / SOL / BTC）及 Apple Pay / Google Pay 支付解锁。'
                  }}
                </p>
              </div>
            </div>

            <!-- 成功解锁提示 -->
            <div v-if="isUnlocked" class="unlock-msg">
              ✔ {{ locale === 'en' ? 'Verified! Welcome back.' : '认证成功，欢迎回来' }}
            </div>

            <!-- 授权码输入 -->
            <div class="field-group">
              <label class="field-label">
                {{ locale === 'en' ? 'Access Code' : '核心授权码' }}
              </label>
              <div class="input-row">
                <input
                  ref="codeInput"
                  v-model="code"
                  :type="showCode ? 'text' : 'password'"
                  class="portal-input"
                  :placeholder="locale === 'en' ? 'Enter access code...' : '请输入核心授权码...'"
                  autocomplete="off"
                  data-lpignore="true"
                  data-1p-ignore
                  @keyup.enter="submitCode"
                />
                <button
                  type="button"
                  class="eye-btn"
                  :aria-label="showCode ? 'Hide' : 'Show'"
                  @click="showCode = !showCode"
                >
                  {{ showCode ? '◉' : '◎' }}
                </button>
              </div>
              <p v-if="codeError" class="field-error">{{ codeError }}</p>
            </div>

            <button
              type="button"
              class="portal-btn portal-btn--primary"
              @click="submitCode"
            >
              {{ locale === 'en' ? 'Verify Access Code' : '验证授权码' }}
            </button>

            <div class="portal-divider">
              <span>{{ locale === 'en' ? 'OR' : '或' }}</span>
            </div>

            <button
              type="button"
              class="portal-btn portal-btn--checkout"
              @click="openCheckout"
            >
              <span>{{ locale === 'en' ? 'Pay with Web3 · Apple Pay · Google Pay' : 'Web3 / Apple Pay / Google Pay 收单解锁' }}</span>
              <span aria-hidden="true">→</span>
            </button>

            <p class="portal-footnote">
              {{
                locale === 'en'
                  ? 'Supports USDT/USDC (Ethereum, Arbitrum, Polygon, Base, BSC, Solana), BTC & Stripe Checkout.'
                  : '支持 USDT/USDC（ETH / Arbitrum / Polygon / Base / BSC / Solana）、BTC 链上实时核验及 Stripe 快捷支付。'
              }}
            </p>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 真实收单弹窗 -->
    <PaymentCheckoutModal
      :visible="visible && showCheckout"
      :product-id="productId"
      @close="showCheckout = false"
      @paid="onPaymentSuccess"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAdmin } from '@/composables/useAdmin'
import PaymentCheckoutModal from './PaymentCheckoutModal.vue'
import type { PaymentOrder } from '@/api/paymentService'

const SECRET = 'Corealis0514'

const props = withDefaults(defineProps<{
  visible: boolean
  productId?: 'pro_model' | 'ai_canvas' | 'sponsor_coffee'
  /** 验证成功后执行的回调动作 */
  pendingAction?: () => void
}>(), {
  productId: 'pro_model',
})

const emit = defineEmits<{
  (e: 'unlock'): void
  (e: 'cancel'): void
}>()

const { locale } = useI18n()
const { unlockAdmin } = useAdmin()

const code = ref('')
const showCode = ref(false)
const codeError = ref('')
const isShaking = ref(false)
const isUnlocked = ref(false)
const showCheckout = ref(false)
const codeInput = ref<HTMLInputElement | null>(null)

watch(() => props.visible, (v) => {
  if (v) {
    showCheckout.value = false
    code.value = ''
    codeError.value = ''
    isUnlocked.value = false
    nextTick(() => {
      codeInput.value?.focus()
    })
  } else {
    showCheckout.value = false
  }
})

function submitCode() {
  if (code.value === SECRET) {
    unlockAdmin()
    isUnlocked.value = true
    props.pendingAction?.()
    emit('unlock')
  } else {
    codeError.value = locale.value === 'en' ? 'Invalid access code. Please try again.' : '授权码无效，请重试。'
    triggerShake()
    code.value = ''
  }
}

function triggerShake() {
  isShaking.value = true
  setTimeout(() => { isShaking.value = false }, 460)
}

function openCheckout() {
  showCheckout.value = true
}

function onPaymentSuccess(_order: PaymentOrder) {
  unlockAdmin()
  isUnlocked.value = true
  showCheckout.value = false
  props.pendingAction?.()
  emit('unlock')
}
</script>

<style scoped>
/* ── 遮罩 ── */
.portal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 15, 14, 0.56);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 16px;
}

/* ── 弹窗主体（遵循 design.md Glassmorphism） ── */
.portal-box {
  background: var(--bg-glass-modal);
  backdrop-filter: blur(24px) saturate(160%);
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  border: 1px solid var(--border-glass);
  border-radius: 1.5rem;
  box-shadow: var(--shadow-glass-hover);
  width: 100%;
  max-width: 410px;
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
  scrollbar-width: none;
}
.portal-box::-webkit-scrollbar { display: none; }

.shake {
  animation: shake 0.45s cubic-bezier(.36,.07,.19,.97) both;
}
@keyframes shake {
  10%, 90%  { transform: translateX(-3px); }
  20%, 80%  { transform: translateX(5px); }
  30%, 50%, 70% { transform: translateX(-7px); }
  40%, 60%  { transform: translateX(7px); }
}

/* ── 顶栏 ── */
.portal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-glass);
}

.portal-badge-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.portal-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: var(--accent);
}

.portal-badge {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--text-primary);
  text-transform: uppercase;
}

.portal-close {
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  border: 1px solid var(--border-glass);
  background: var(--surface-pill);
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.18s ease, border-color 0.18s ease, background 0.18s ease;
}
.portal-close:hover {
  color: var(--text-primary);
  border-color: var(--border-glass-hover);
  background: var(--accent-soft);
}

/* ── Body ── */
.portal-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.portal-info-banner {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 1rem;
  background: var(--accent-soft);
  border: 1px solid rgba(217, 119, 87, 0.28);
}

.portal-info-icon {
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  background: var(--accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  flex-shrink: 0;
  margin-top: 1px;
}

.portal-info-content {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.portal-info-title {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
}

.portal-info-body {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 12px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.unlock-msg {
  padding: 10px 14px;
  border-radius: 0.75rem;
  background: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: #10B981;
  font-size: 12px;
  font-weight: 600;
}

/* ── 输入框 ── */
.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.input-row {
  display: flex;
  align-items: center;
  border-radius: 0.75rem;
  border: 1px solid var(--border-glass);
  background: var(--surface-pill);
  overflow: hidden;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}
.input-row:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.portal-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  padding: 10px 12px;
  letter-spacing: 0.06em;
}
.portal-input::placeholder {
  color: var(--text-tertiary);
  font-family: var(--font-sans);
  letter-spacing: 0;
  font-weight: 400;
}

.eye-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0 12px;
  font-size: 14px;
  transition: color 0.15s ease;
}
.eye-btn:hover {
  color: var(--text-primary);
}

.field-error {
  font-family: var(--font-sans);
  font-size: 12px;
  color: #EF4444;
  font-weight: 500;
  margin: 0;
}

/* ── 按钮 ── */
.portal-btn {
  width: 100%;
  border-radius: 0.75rem;
  padding: 11px 16px;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.18s ease, opacity 0.18s ease, border-color 0.18s ease, background 0.18s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.portal-btn--primary {
  background: var(--accent);
  color: #ffffff;
  border: 1px solid transparent;
}
.portal-btn--primary:hover {
  opacity: 0.92;
  transform: translateY(-1px);
}

.portal-btn--checkout {
  background: var(--surface-pill);
  color: var(--text-primary);
  border: 1px solid var(--border-glass);
}
.portal-btn--checkout:hover {
  border-color: var(--accent);
  background: var(--accent-soft);
  transform: translateY(-1px);
}

.portal-divider {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-tertiary);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.1em;
}
.portal-divider::before,
.portal-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border-glass);
}

.portal-footnote {
  margin: 0;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-tertiary);
  text-align: center;
}

/* ── 过渡动效 ── */
.portal-fade-enter-active,
.portal-fade-leave-active {
  transition: opacity 0.22s ease;
}
.portal-fade-enter-active .portal-box,
.portal-fade-leave-active .portal-box {
  transition: transform 0.28s cubic-bezier(0.05, 0.7, 0.1, 1), opacity 0.22s ease;
}
.portal-fade-enter-from,
.portal-fade-leave-to {
  opacity: 0;
}
.portal-fade-enter-from .portal-box,
.portal-fade-leave-to .portal-box {
  opacity: 0;
  transform: translateY(10px) scale(0.97);
}
</style>
