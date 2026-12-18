<template>
  <Teleport to="body">
    <Transition name="checkout-modal">
      <div
        v-if="visible"
        class="fixed inset-0 z-[240] flex items-center justify-center p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        :aria-label="locale === 'en' ? 'Checkout & Unlock' : '收银台与解锁'"
        @click.self="$emit('close')"
      >
        <!-- Backdrop -->
        <div class="checkout-backdrop absolute inset-0 bg-black/55 backdrop-blur-md" @click="$emit('close')" />

        <!-- Modal Shell -->
        <div
          class="checkout-card glass-modal relative z-10 w-full max-w-lg rounded-3xl border overflow-hidden max-h-[90dvh] flex flex-col"
          style="border-color: var(--border-glass-hover);"
          @click.stop
        >
          <!-- ── Header ── -->
          <div
            class="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
            style="border-color: var(--border-glass); background: var(--surface-pill);"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <span
                class="w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0"
                style="background: var(--accent-soft); color: var(--accent);"
              >◈</span>
              <div class="min-w-0">
                <h2 class="font-display font-bold text-base truncate" style="color: var(--text-primary);">
                  {{ locale === 'en' ? activeProduct.name : activeProduct.name_zh }}
                </h2>
                <p class="font-mono text-[10px] uppercase tracking-wider" style="color: var(--text-tertiary);">
                  {{ locale === 'en' ? 'REAL ON-CHAIN & STRIPE ACQUIRING' : '实时链上核验 · 统一收单终端' }}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-2.5 flex-shrink-0">
              <span
                class="font-display font-extrabold text-lg px-3 py-1 rounded-full tabular-nums"
                style="background: var(--accent-soft); color: var(--accent);"
              >${{ activeProduct.amount_usd.toFixed(2) }}</span>
              <button
                @click="$emit('close')"
                class="glass-pill w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs
                       hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                :aria-label="locale === 'en' ? 'Close' : '关闭'"
              >✕</button>
            </div>
          </div>

          <!-- ── Payment Rail Tabs (Web3 / Apple Pay & Google Pay) ── -->
          <div class="px-6 pt-4 pb-2 flex gap-2 flex-shrink-0">
            <button
              class="flex-1 py-2.5 px-3 rounded-xl font-mono text-xs font-semibold border transition-all flex items-center justify-center gap-1.5"
              :style="rail === 'web3'
                ? { background: 'var(--accent)', color: '#FFFFFF', borderColor: 'var(--accent)' }
                : { background: 'var(--surface-pill)', color: 'var(--text-secondary)', borderColor: 'var(--border-glass)' }"
              @click="rail = 'web3'"
            >
              <span>◆</span>
              <span>{{ locale === 'en' ? 'Web3 (USDT / SOL / BTC)' : 'Web3 链上支付' }}</span>
            </button>
            <button
              class="flex-1 py-2.5 px-3 rounded-xl font-mono text-xs font-semibold border transition-all flex items-center justify-center gap-1.5"
              :style="rail === 'stripe'
                ? { background: 'var(--accent)', color: '#FFFFFF', borderColor: 'var(--accent)' }
                : { background: 'var(--surface-pill)', color: 'var(--text-secondary)', borderColor: 'var(--border-glass)' }"
              @click="rail = 'stripe'"
            >
              <svg class="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="5" width="20" height="14" rx="3" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
              <span>Apple / Google Pay</span>
            </button>
          </div>

          <!-- ── Body ── -->
          <div class="p-6 pt-3 overflow-y-auto flex flex-col gap-4">

            <!-- Loading config -->
            <div v-if="configLoading" class="py-10 text-center font-mono text-xs animate-pulse" style="color: var(--text-tertiary);">
              {{ locale === 'en' ? 'Loading payment rails...' : '正在加载收单通道...' }}
            </div>

            <!-- ═══ RAIL 1: WEB3 MULTI-CHAIN (EVM / SOL / BTC) ═══ -->
            <template v-else-if="rail === 'web3'">
              <!-- Chain selector pills -->
              <div>
                <span class="font-mono text-[10px] uppercase tracking-wider block mb-2" style="color: var(--text-tertiary);">
                  {{ locale === 'en' ? 'Select Network' : '选择支付网络' }}
                </span>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="ch in chains"
                    :key="ch.id"
                    class="glass-pill px-3 py-1.5 rounded-full font-mono text-[10px] font-semibold transition-all"
                    :class="selectedChainId === ch.id ? 'active' : ''"
                    @click="selectChain(ch.id)"
                  >{{ ch.name }}</button>
                </div>
              </div>

              <!-- Recipient Address + Live QR Card -->
              <div
                v-if="currentChain"
                class="rounded-2xl border p-4 flex flex-col gap-3"
                style="border-color: var(--border-glass); background: var(--surface-pill);"
              >
                <div class="flex items-center justify-between">
                  <span class="font-mono text-[10px] font-semibold uppercase tracking-wider" style="color: var(--accent);">
                    {{ currentChain.name }} · {{ currentChain.asset }}
                  </span>
                  <span v-if="currentOrder" class="font-mono text-[9px] tabular-nums" style="color: var(--text-tertiary);">
                    #{{ currentOrder.id }}
                  </span>
                </div>

                <div class="flex items-center gap-3.5">
                  <div class="flex-1 min-w-0">
                    <p class="font-mono text-[11px] break-all leading-relaxed select-all" style="color: var(--text-primary);">
                      {{ currentChain.recipient_address }}
                    </p>
                    <div class="flex flex-wrap items-center gap-2 mt-2.5">
                      <button
                        @click="copyAddress"
                        class="glass-pill px-3 py-1 rounded-full font-mono text-[10px] font-semibold"
                        :class="copied ? 'active' : ''"
                      >
                        {{ copied ? (locale === 'en' ? '✓ Copied' : '✓ 已复制') : (locale === 'en' ? 'Copy Address' : '复制地址') }}
                      </button>
                      <!-- One-click EIP-1193 Wallet Pay (EVM chains only) -->
                      <button
                        v-if="currentChain.family === 'evm'"
                        @click="payWithWallet"
                        :disabled="walletBusy"
                        class="px-3 py-1 rounded-full font-mono text-[10px] font-semibold text-white
                               hover:opacity-90 transition-opacity disabled:opacity-50"
                        style="background: var(--accent);"
                      >
                        {{ walletBusy
                          ? (locale === 'en' ? 'Connecting...' : '唤起钱包中...')
                          : (locale === 'en' ? '⚡ Pay with Wallet' : '⚡ 连接钱包一键支付') }}
                      </button>
                    </div>
                  </div>
                  <div class="w-24 h-24 rounded-2xl bg-white p-1.5 flex-shrink-0 border flex items-center justify-center" style="border-color: var(--border-glass);">
                    <canvas ref="qrCanvas" class="w-full h-full"></canvas>
                  </div>
                </div>
              </div>

              <!-- Real On-Chain TxHash Verification -->
              <div class="flex flex-col gap-2">
                <label class="font-mono text-[10px] uppercase tracking-wider" style="color: var(--text-tertiary);">
                  {{ locale === 'en' ? 'On-Chain Transaction Hash (Auto-filled after wallet pay)' : '链上交易哈希 TxHash（钱包支付后自动回填，或手动粘贴）' }}
                </label>
                <div class="flex gap-2">
                  <input
                    v-model="txHash"
                    type="text"
                    autocomplete="off"
                    spellcheck="false"
                    data-lpignore="true"
                    :placeholder="currentChain?.family === 'evm' ? '0x...' : (locale === 'en' ? 'Paste TxHash / Signature...' : '粘贴链上交易哈希 / 签名...')"
                    class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border font-mono text-xs focus:outline-none focus:!border-[var(--accent)] transition-colors"
                    style="background: var(--surface-pill); border-color: var(--border-glass); color: var(--text-primary);"
                    :disabled="verifyState === 'verifying' || verifyState === 'paid'"
                  />
                  <button
                    @click="verifyOnChain"
                    :disabled="!txHash.trim() || verifyState === 'verifying' || verifyState === 'paid'"
                    class="px-4 py-2.5 rounded-xl font-mono text-xs font-semibold text-white flex-shrink-0
                           hover:opacity-90 transition-opacity disabled:opacity-45 disabled:cursor-not-allowed"
                    style="background: var(--accent);"
                  >
                    {{ verifyState === 'verifying'
                      ? (locale === 'en' ? 'Verifying...' : '链上核验中...')
                      : (locale === 'en' ? 'Verify' : '链上验单') }}
                  </button>
                </div>

                <!-- Status feedback -->
                <div
                  v-if="statusMessage"
                  class="rounded-2xl border px-3.5 py-2.5 font-mono text-xs leading-relaxed"
                  :style="verifyState === 'paid'
                    ? { background: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.35)', color: '#10B981' }
                    : verifyState === 'error'
                      ? { background: 'rgba(239, 68, 68, 0.10)', borderColor: 'rgba(239, 68, 68, 0.35)', color: '#EF4444' }
                      : { background: 'var(--accent-soft)', borderColor: 'var(--border-glass-hover)', color: 'var(--accent)' }"
                >
                  {{ statusMessage }}
                </div>
              </div>
            </template>

            <!-- ═══ RAIL 2: APPLE PAY / GOOGLE PAY / CARD (STRIPE CHECKOUT) ═══ -->
            <template v-else>
              <div
                class="rounded-2xl border p-5 flex flex-col gap-4"
                style="border-color: var(--border-glass); background: var(--surface-pill);"
              >
                <!-- Official Payment Brand Marks (Apple Pay / Google Pay / Visa / Mastercard) -->
                <div class="flex flex-wrap items-center gap-2.5" aria-label="Supported payment methods">
                  <!-- Apple Pay Official Mark -->
                  <span
                    class="inline-flex items-center justify-center gap-1 h-9 px-3.5 rounded-lg select-none shadow-sm"
                    style="background: #000000; color: #FFFFFF; border: 1px solid rgba(255,255,255,0.16);"
                    title="Apple Pay"
                  >
                    <svg class="w-3.5 h-4 -mt-0.5 flex-shrink-0" viewBox="0 0 14 17" fill="currentColor" aria-hidden="true">
                      <path d="M11.62 8.95c-.02-1.92 1.57-2.85 1.64-2.9-.9-1.31-2.29-1.49-2.78-1.51-1.17-.12-2.31.7-2.91.7-.61 0-1.53-.68-2.52-.66-1.29.02-2.49.76-3.15 1.92-1.35 2.34-.35 5.8.96 7.7.64.93 1.41 1.97 2.41 1.93.97-.04 1.34-.62 2.51-.62 1.17 0 1.5.62 2.52.6 1.05-.02 1.71-.94 2.34-1.87.74-1.08 1.04-2.13 1.06-2.18-.02-.01-2.06-.79-2.08-3.11zM9.7 3.22c.53-.65.89-1.55.79-2.45-.77.03-1.71.51-2.26 1.15-.49.57-.93 1.49-.81 2.37.86.07 1.74-.43 2.28-1.07z" />
                    </svg>
                    <span style="font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif; font-size: 13.5px; font-weight: 500; letter-spacing: -0.02em; line-height: 1;">Pay</span>
                  </span>

                  <!-- Google Pay Official Mark -->
                  <span
                    class="inline-flex items-center justify-center gap-1 h-9 px-3.5 rounded-lg select-none shadow-sm"
                    style="background: #FFFFFF; color: #3C4043; border: 1px solid #DADCE0;"
                    title="Google Pay"
                  >
                    <svg class="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
                    </svg>
                    <span style="font-family: 'Google Sans', 'Plus Jakarta Sans', sans-serif; font-size: 13.5px; font-weight: 500; letter-spacing: -0.01em; line-height: 1; color: #3C4043;">Pay</span>
                  </span>

                  <!-- Visa Official Mark -->
                  <span
                    class="inline-flex items-center justify-center h-9 px-3.5 rounded-lg select-none shadow-sm"
                    style="background: #FFFFFF; border: 1px solid #DADCE0;"
                    title="Visa"
                  >
                    <svg class="h-3.5 w-auto" viewBox="0 0 60 20" fill="none" aria-hidden="true">
                      <text
                        x="0"
                        y="16.5"
                        fill="#1434CB"
                        font-family="'Plus Jakarta Sans', 'Arial Black', sans-serif"
                        font-size="19"
                        font-weight="900"
                        font-style="italic"
                        letter-spacing="-0.8"
                      >VISA</text>
                    </svg>
                  </span>

                  <!-- Mastercard Official Mark -->
                  <span
                    class="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg select-none shadow-sm"
                    style="background: #FFFFFF; border: 1px solid #DADCE0;"
                    title="Mastercard"
                  >
                    <svg class="h-5 w-8 flex-shrink-0" viewBox="0 0 36 22" fill="none" aria-hidden="true">
                      <circle cx="13" cy="11" r="9.5" fill="#EB001B" />
                      <circle cx="23" cy="11" r="9.5" fill="#F79E1B" />
                      <path
                        d="M18 3.62A9.47 9.47 0 0 0 14.5 11c0 3.04 1.43 5.75 3.5 7.38A9.47 9.47 0 0 0 21.5 11c0-3.04-1.43-5.75-3.5-7.38z"
                        fill="#FF5F00"
                      />
                    </svg>
                    <span style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 10.5px; font-weight: 700; color: #18181B; letter-spacing: -0.02em;">mastercard</span>
                  </span>
                </div>

                <p class="text-xs leading-relaxed" style="color: var(--text-secondary);">
                  {{ locale === 'en'
                    ? 'Powered by Stripe Checkout with native Apple Pay, Google Pay, Visa, and Mastercard acquiring. Orders are verified via HMAC-SHA256 webhooks.'
                    : '通过 Stripe Checkout 托管收银台原生支持 Apple Pay、Google Pay、Visa 与 Mastercard 国际卡收单，后端通过 HMAC-SHA256 Webhook 实时验签落单。' }}
                </p>

                <button
                  @click="startStripeCheckout"
                  :disabled="stripeBusy || !stripeEnabled"
                  class="w-full py-3 px-5 rounded-xl font-display font-semibold text-sm text-white
                         hover:opacity-90 transition-opacity disabled:opacity-45 disabled:cursor-not-allowed"
                  style="background: var(--accent);"
                >
                  <span v-if="stripeBusy">{{ locale === 'en' ? 'Redirecting to Stripe...' : '正在创建 Stripe 收银台...' }}</span>
                  <span v-else-if="stripeEnabled">
                    {{ locale === 'en' ? `Pay $${activeProduct.amount_usd.toFixed(2)} with Apple / Google Pay` : `使用 Apple / Google Pay 支付 $${activeProduct.amount_usd.toFixed(2)}` }}
                  </span>
                  <span v-else>
                    {{ locale === 'en' ? 'Pending STRIPE_SECRET_KEY on Server' : '需在 Fly.io 填入 STRIPE_SECRET_KEY 后启用' }}
                  </span>
                </button>

                <p v-if="!stripeEnabled" class="font-mono text-[10px] leading-relaxed" style="color: var(--text-tertiary);">
                  {{ locale === 'en'
                    ? 'Backend Stripe Checkout & Webhook endpoints are live. Run `fly secrets set STRIPE_SECRET_KEY=... STRIPE_WEBHOOK_SECRET=... --app haoyuan-api` to activate.'
                    : '后端 Stripe Checkout 与 Webhook 验签已就绪；在 Fly.io 配置 STRIPE_SECRET_KEY 与 STRIPE_WEBHOOK_SECRET 后即刻自动启用，当前可直接使用左侧 Web3 链上支付。' }}
                </p>

                <div
                  v-if="stripeError"
                  class="rounded-xl border border-red-400/35 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-500"
                >
                  {{ stripeError }}
                </div>
              </div>
            </template>

          </div>

          <!-- ── Footer ── -->
          <div
            class="px-6 py-3 border-t flex items-center justify-between flex-shrink-0"
            style="border-color: var(--border-glass); background: var(--surface-pill);"
          >
            <span class="font-mono text-[9px] uppercase tracking-wider" style="color: var(--text-tertiary);">
              {{ locale === 'en' ? 'RPC ON-CHAIN VERIFIED · SQLITE WAL' : '真实链上 RPC 核验 · SQLITE 防重放' }}
            </span>
            <span class="font-mono text-[9px] font-semibold px-2 py-0.5 rounded-full"
                  style="background: rgba(16, 185, 129, 0.14); color: #10B981;">
              LIVE ACQUIRING
            </span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import QRCode from 'qrcode'
import {
  fetchPaymentConfig,
  createWeb3Order,
  verifyWeb3Order,
  createStripeCheckout,
  sendEvmTokenPayment,
  type ChainOption,
  type PaymentOrder,
  type PaymentProduct,
} from '@/api/paymentService'

const props = withDefaults(defineProps<{
  visible: boolean
  productId?: 'pro_model' | 'ai_canvas' | 'sponsor_coffee'
}>(), {
  productId: 'pro_model',
})

const emit = defineEmits<{
  close: []
  paid: [order: PaymentOrder]
}>()

const { locale } = useI18n()

const rail            = ref<'web3' | 'stripe'>('web3')
const configLoading   = ref(false)
const stripeEnabled   = ref(false)
const products        = ref<PaymentProduct[]>([])
const chains          = ref<ChainOption[]>([])
const selectedChainId = ref('ethereum')
const currentOrder    = ref<PaymentOrder | null>(null)
const qrCanvas        = ref<HTMLCanvasElement | null>(null)
const copied          = ref(false)
const txHash          = ref('')
const walletBusy      = ref(false)
const stripeBusy      = ref(false)
const stripeError     = ref('')
const verifyState     = ref<'idle' | 'verifying' | 'paid' | 'error'>('idle')
const statusMessage   = ref('')

const FALLBACK_PRODUCTS: Record<string, PaymentProduct> = {
  pro_model: { id: 'pro_model', name: 'Lyria AI Pro Access', name_zh: 'Lyria AI Pro 满血模型解锁', description: 'Pro model access', amount_usd: 2.99 },
  ai_canvas: { id: 'ai_canvas', name: 'AI Canvas Unlimited Pass', name_zh: 'AI 涂鸦画板无限次识别', description: 'Unlimited canvas vision', amount_usd: 1.99 },
  sponsor_coffee: { id: 'sponsor_coffee', name: 'Support Corealis Lab', name_zh: '赞助 Corealis 独立开发', description: 'Support development', amount_usd: 0.99 },
}

const activeProduct = computed<PaymentProduct>(() =>
  products.value.find(p => p.id === props.productId) ?? FALLBACK_PRODUCTS[props.productId] ?? FALLBACK_PRODUCTS.pro_model
)

const currentChain = computed<ChainOption | null>(() =>
  chains.value.find(c => c.id === selectedChainId.value) ?? chains.value[0] ?? null
)

async function renderQR() {
  await nextTick()
  if (!qrCanvas.value || !currentChain.value) return
  const payload = currentChain.value.family === 'bitcoin'
    ? `bitcoin:${currentChain.value.recipient_address}`
    : currentChain.value.recipient_address
  await QRCode.toCanvas(qrCanvas.value, payload, {
    width: 88,
    margin: 1,
    color: { dark: '#18181B', light: '#FFFFFF' },
  })
}

async function initCheckout() {
  verifyState.value = 'idle'
  statusMessage.value = ''
  stripeError.value = ''
  txHash.value = ''
  currentOrder.value = null

  if (chains.value.length === 0) {
    configLoading.value = true
    try {
      const cfg = await fetchPaymentConfig()
      stripeEnabled.value = cfg.stripe_enabled
      products.value = cfg.products
      chains.value = cfg.chains
      if (cfg.chains.length > 0 && !cfg.chains.some(c => c.id === selectedChainId.value)) {
        selectedChainId.value = cfg.chains[0].id
      }
    } catch {
      // Fallback addresses if API unreachable
      chains.value = [
        { id: 'ethereum', family: 'evm', name: 'Ethereum (ERC-20)', chain_id_hex: '0x1', asset: 'USDT', contract_address: '0xdac17f958d2ee523a2206206994597c13d831ec7', decimals: 6, recipient_address: '0x07aff12e5fe7717e0ce7a9e54fd175726c00c83f', explorer_tx_prefix: 'https://etherscan.io/tx/' },
        { id: 'solana', family: 'solana', name: 'Solana (USDT / USDC / SOL)', asset: 'USDT', decimals: 6, recipient_address: '2UzTDHdABXTUgbcgbMrMq5N6Ce1CDVBh7ELgVu3Q18jf', explorer_tx_prefix: 'https://solscan.io/tx/' },
        { id: 'bitcoin', family: 'bitcoin', name: 'Bitcoin (SegWit)', asset: 'BTC', decimals: 8, recipient_address: 'bc1qh4xv00rgkyr73mgeqfrhv2d2wkwtvdulg9macp', explorer_tx_prefix: 'https://mempool.space/tx/' },
      ]
    } finally {
      configLoading.value = false
    }
  }

  await ensureOrder()
  await renderQR()
}

async function ensureOrder() {
  if (!currentChain.value) return
  try {
    currentOrder.value = await createWeb3Order(props.productId, currentChain.value.id)
  } catch {
    // Allow QR copy even if order creation fails transiently
  }
}

async function selectChain(chainId: string) {
  selectedChainId.value = chainId
  verifyState.value = 'idle'
  statusMessage.value = ''
  await ensureOrder()
  await renderQR()
}

function copyAddress() {
  if (!currentChain.value) return
  navigator.clipboard?.writeText(currentChain.value.recipient_address).then(() => {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  })
}

async function payWithWallet() {
  if (!currentChain.value || currentChain.value.family !== 'evm') return
  walletBusy.value = true
  statusMessage.value = ''
  try {
    if (!currentOrder.value) await ensureOrder()
    const hash = await sendEvmTokenPayment(currentChain.value, activeProduct.value.amount_usd)
    txHash.value = hash
    statusMessage.value = locale.value === 'en'
      ? `Transaction broadcast (${hash.slice(0, 12)}...). Click Verify once confirmed on-chain.`
      : `交易已广播（${hash.slice(0, 12)}...），等待区块确认后点击「链上验单」即可自动解锁。`
    verifyState.value = 'idle'
  } catch (e: any) {
    verifyState.value = 'error'
    if (e?.message === 'NO_WALLET') {
      statusMessage.value = locale.value === 'en'
        ? 'No browser Web3 wallet detected (MetaMask / OKX / Coinbase). Please scan the QR code or copy the address.'
        : '未检测到浏览器 Web3 钱包（MetaMask / OKX / Coinbase），请扫码或复制地址转账后粘贴 TxHash 验单。'
    } else {
      statusMessage.value = e?.message || (locale.value === 'en' ? 'Wallet transaction cancelled.' : '钱包支付已取消或失败。')
    }
  } finally {
    walletBusy.value = false
  }
}

async function verifyOnChain() {
  if (!txHash.value.trim() || !currentChain.value) return
  verifyState.value = 'verifying'
  statusMessage.value = ''
  try {
    if (!currentOrder.value) await ensureOrder()
    if (!currentOrder.value) throw new Error('Order could not be created')
    const paidOrder = await verifyWeb3Order(currentOrder.value.id, txHash.value.trim(), currentChain.value.id)
    currentOrder.value = paidOrder
    verifyState.value = 'paid'
    statusMessage.value = locale.value === 'en'
      ? `✓ Confirmed on-chain! Order ${paidOrder.id} unlocked.`
      : `✓ 链上回执核验通过！订单 ${paidOrder.id} 已解锁。`
    if (paidOrder.unlock_token) {
      localStorage.setItem(`corealis_unlock_${paidOrder.product_id}`, paidOrder.unlock_token)
    }
    emit('paid', paidOrder)
  } catch (e: any) {
    verifyState.value = 'error'
    statusMessage.value = e?.message || (locale.value === 'en' ? 'Verification failed.' : '链上核验未通过，请确认交易已上链且金额/收款地址正确。')
  }
}

async function startStripeCheckout() {
  stripeBusy.value = true
  stripeError.value = ''
  try {
    const res = await createStripeCheckout(props.productId)
    window.location.href = res.checkout_url
  } catch (e: any) {
    stripeError.value = e?.message || 'Stripe Checkout unavailable'
  } finally {
    stripeBusy.value = false
  }
}

watch(() => props.visible, (v) => {
  if (v) initCheckout()
})

watch(rail, (r) => {
  if (r === 'web3' && props.visible) renderQR()
})

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.visible) emit('close')
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.checkout-modal-enter-active,
.checkout-modal-leave-active {
  transition: opacity 0.25s ease;
}
.checkout-modal-enter-active .checkout-card {
  transition: transform 0.32s var(--ease-emphasized), opacity 0.24s ease;
}
.checkout-modal-leave-active .checkout-card {
  transition: transform 0.2s var(--ease-standard), opacity 0.18s ease;
}
.checkout-modal-enter-from,
.checkout-modal-leave-to {
  opacity: 0;
}
.checkout-modal-enter-from .checkout-card,
.checkout-modal-leave-to .checkout-card {
  transform: translateY(16px) scale(0.94);
  opacity: 0;
}
</style>
