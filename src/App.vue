<template>
  <div class="min-h-screen flex flex-col">

    <!-- Navbar — 暖中性毛玻璃顶部导航（blur(20px) + 1px 克制描边） -->
    <header class="glass-surface fixed top-0 left-0 right-0 z-50 border-x-0 border-t-0">

      <!-- ── 第一行：Logo | 搜索栏 | 主题切换 + 语言切换 ── -->
      <div class="w-full h-14 flex items-stretch border-b" style="border-color: var(--border-glass);">

        <!-- 左区：Logo -->
        <RouterLink
          to="/"
          class="logo-mark flex items-center gap-2 font-display font-black tracking-tight select-none
                 px-4 border-r shrink-0 h-full
                 sm:px-5 sm:gap-2.5"
          style="border-color: var(--border-glass);"
          aria-label="Corealis — 返回首页"
          @click="handleNavClick('/', $event)"
        >
          <svg
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            class="logo-icon flex-shrink-0 w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]"
            aria-hidden="true"
          >
            <rect x="5" y="5" width="13" height="13" rx="3" fill="var(--accent)" stroke="currentColor" stroke-width="1.8"/>
            <rect x="2" y="2" width="13" height="13" rx="3" fill="var(--bg-canvas)" stroke="currentColor" stroke-width="2"/>
            <circle cx="8.5" cy="8.5" r="1.8" fill="currentColor"/>
          </svg>
          <span class="logo-text leading-none text-[15px] font-black tracking-[-0.02em] sm:text-[17px]" style="color: var(--text-primary);">
            Corealis
          </span>
        </RouterLink>

        <!-- 中区：搜索栏（仅 PC/平板可见，sm 以下隐藏） -->
        <div class="hidden sm:flex flex-1 items-center justify-center px-6 lg:px-12">
          <div
            class="search-bar-wrap w-full max-w-[520px] flex items-stretch relative"
            v-click-outside="closeSearchPanel"
          >
            <!-- 动态滚动 placeholder（input 无内容且未 focus 时显示） -->
            <transition name="ph-fade" mode="out-in">
              <span
                v-if="!searchQuery && !searchFocused"
                :key="phIndex"
                class="search-ph-ghost pointer-events-none absolute left-0 top-0 h-[38px] flex items-center
                       px-4 font-mono text-[12px] font-normal select-none
                       overflow-hidden whitespace-nowrap max-w-[calc(100%-52px)]"
                style="color: var(--text-muted);"
                aria-hidden="true"
              >{{ locale === 'en' ? phLinesEn[phIndex] : phLinesZh[phIndex] }}</span>
            </transition>
            <input
              ref="searchInputEl"
              v-model="searchQuery"
              type="search"
              name="site-search"
              role="searchbox"
              :aria-expanded="searchIsOpen"
              aria-autocomplete="list"
              aria-controls="global-search-list"
              :aria-activedescendant="activeIdx >= 0 ? `gs-item-${activeIdx}` : undefined"
              class="search-input flex-1 font-mono text-[13px] font-medium
                     rounded-l-xl border border-r-0
                     px-4 py-0 h-[38px]
                     outline-none placeholder-transparent transition-colors"
              style="background: var(--bg-glass); color: var(--text-primary); border-color: var(--border-glass);"
              placeholder=" "
              autocomplete="off"
              autocorrect="off"
              autocapitalize="off"
              spellcheck="false"
              data-lpignore="true"
              data-1p-ignore
              data-form-type="other"
              @input="onSearchInput"
              @focus="onSearchFocus"
              @blur="onSearchBlur"
              @keydown="onSearchKeydown"
            />
            <button
              class="search-btn h-[38px] px-4 font-mono font-semibold text-[12px] tracking-wider uppercase
                     rounded-r-xl border transition-colors"
              style="background: var(--accent-soft); border-color: var(--border-glass); color: var(--accent);"
              aria-label="Search"
              @click.prevent="doSearch"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" stroke-width="2"/>
                <line x1="10" y1="10" x2="15" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>

            <!-- ── 预测搜索下拉面板 ── -->
            <transition name="search-drop">
              <div
                v-if="searchIsOpen"
                id="global-search-list"
                role="listbox"
                class="glass-surface search-dropdown absolute left-0 right-0 top-[44px] z-[200]
                       rounded-2xl overflow-hidden"
              >
                <!-- 本地结果列表 -->
                <ul>
                  <li
                    v-for="(item, idx) in searchResults"
                    :key="idx"
                    :id="`gs-item-${idx}`"
                    role="option"
                    :aria-selected="activeIdx === idx"
                    class="gs-row flex items-center gap-2.5 px-4 py-2.5 cursor-pointer border-b group"
                    style="border-color: var(--border-glass);"
                    :class="activeIdx === idx ? 'gs-row--active' : ''"
                    @mousedown.prevent="pickResult(item)"
                    @mousemove="activeIdx = idx"
                  >
                    <!-- 类型图标 -->
                    <span class="flex-shrink-0 text-[15px] w-5 text-center">{{ item.icon }}</span>

                    <!-- 文字区 -->
                    <div class="flex-1 min-w-0">
                      <p class="font-mono font-bold text-[12px] truncate leading-tight" style="color: var(--text-primary);">
                        <template v-for="(part, pi) in (locale === 'en' ? item.highlightsEn : item.highlights)" :key="pi">
                          <mark v-if="part.highlight" class="gs-highlight">{{ part.text }}</mark>
                          <span v-else>{{ part.text }}</span>
                        </template>
                      </p>
                      <p class="font-mono text-[10px] truncate leading-snug mt-0.5" style="color: var(--text-muted);">
                        {{ item.desc }}
                      </p>
                    </div>

                    <!-- 类型 badge -->
                    <span class="glass-pill flex-shrink-0 font-mono text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5">
                      {{ locale === 'en' ? item.typeLabel.en : item.typeLabel.zh }}
                    </span>
                  </li>

                  <!-- 空结果提示 -->
                  <li
                    v-if="searchResults.length === 0"
                    class="px-4 py-2.5 border-b"
                    style="border-color: var(--border-glass);"
                  >
                    <p class="font-mono text-[11px]" style="color: var(--text-muted);">
                      {{ locale === 'en' ? 'No local results' : '暂无本地匹配' }}
                    </p>
                  </li>

                  <!-- 固定末尾：在网上搜索 -->
                  <li
                    :id="`gs-item-${searchResults.length}`"
                    role="option"
                    :aria-selected="activeIdx === searchResults.length"
                    class="gs-row gs-web-row flex items-center gap-2.5 px-4 py-2.5 cursor-pointer"
                    :class="activeIdx === searchResults.length ? 'gs-row--active' : ''"
                    @mousedown.prevent="doSearch"
                    @mousemove="activeIdx = searchResults.length"
                  >
                    <svg class="flex-shrink-0 w-4 h-4 opacity-60" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" stroke-width="2"/>
                      <line x1="10" y1="10" x2="14.5" y2="14.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <span class="font-mono text-[11px] font-semibold" style="color: var(--text-secondary);">
                      {{ locale === 'en'
                        ? `Search "${searchQuery}" on the web`
                        : `在网上搜索 "${searchQuery}"` }}
                    </span>
                    <span class="ml-auto font-mono text-[9px] uppercase tracking-widest" style="color: var(--text-muted);">↗ WEB</span>
                  </li>
                </ul>

                <!-- 底部快捷键提示 -->
                <div class="flex items-center gap-3 px-4 py-1.5 border-t" style="border-color: var(--border-glass);">
                  <span class="font-mono text-[9px] flex items-center gap-1" style="color: var(--text-muted);">
                    <kbd class="border rounded px-1 text-[8px]" style="border-color: var(--border-glass);">↑↓</kbd>
                    {{ locale === 'en' ? 'navigate' : '导航' }}
                  </span>
                  <span class="font-mono text-[9px] flex items-center gap-1" style="color: var(--text-muted);">
                    <kbd class="border rounded px-1 text-[8px]" style="border-color: var(--border-glass);">↵</kbd>
                    {{ locale === 'en' ? 'select' : '选择' }}
                  </span>
                  <span class="font-mono text-[9px] flex items-center gap-1" style="color: var(--text-muted);">
                    <kbd class="border rounded px-1 text-[8px]" style="border-color: var(--border-glass);">Esc</kbd>
                    {{ locale === 'en' ? 'close' : '关闭' }}
                  </span>
                </div>
              </div>
            </transition>
          </div>
        </div>

        <!-- 手机端搜索按钮（sm 以上隐藏） -->
        <button
          class="sm:hidden flex items-center justify-center w-[46px] shrink-0 border-l ml-auto bg-transparent transition-colors"
          style="border-color: var(--border-glass); color: var(--text-primary);"
          :style="mobileSearchOpen ? { background: 'var(--accent-soft)', color: 'var(--accent)' } : {}"
          aria-label="搜索"
          @click="toggleMobileSearch"
        >
          <svg v-if="!mobileSearchOpen" width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <circle cx="7.5" cy="7.5" r="5" stroke="currentColor" stroke-width="2"/>
            <line x1="11.5" y1="11.5" x2="17" y2="17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <svg v-else width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <line x1="2" y1="2" x2="14" y2="14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <line x1="14" y1="2" x2="2" y2="14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>

        <!-- 右区：Dev Mode 胶囊 / 开发者登录 + 明暗主题切换 + 语言切换 -->
        <div class="flex items-center justify-center gap-2 px-3 sm:px-5 shrink-0 border-l sm:ml-0" style="border-color: var(--border-glass);">
          <div v-if="isDeveloper" class="flex items-center gap-1">
            <RouterLink
              to="/admin"
              class="glass-pill active px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide"
              title="Open Developer Console (/admin)"
            >
              <span class="w-1.5 h-1.5 rounded-full" style="background: var(--accent);"></span>
              <span class="hidden md:inline">Dev Mode</span>
              <span class="md:hidden">Dev</span>
            </RouterLink>
            <button
              type="button"
              class="glass-pill px-2 py-1 font-mono text-[10px]"
              :title="locale === 'en' ? 'Sign out Dev Mode' : '退出开发者模式'"
              aria-label="Sign out Dev Mode"
              @click="logoutDeveloper"
            >⎋</button>
          </div>
          <button
            v-else
            type="button"
            class="glass-pill px-2 py-1 font-mono text-xs opacity-60 hover:opacity-100"
            title="Developer Login (Ctrl+Shift+L)"
            aria-label="Developer Login"
            @click="openLoginModal"
          >
            <span aria-hidden="true">⌘</span>
          </button>

          <button
            type="button"
            class="glass-pill px-2.5 py-1 font-mono text-xs font-semibold"
            :class="{ active: isChristmas }"
            :aria-pressed="isChristmas"
            :aria-label="isChristmas ? t('theme.christmas_on') : t('theme.christmas_off')"
            :title="isChristmas
              ? (isUsingLocalOverride ? `${t('theme.christmas_on')} · ${t('theme.christmas_local_hint')}` : t('theme.christmas_on'))
              : (isUsingLocalOverride ? `${t('theme.christmas_off')} · ${t('theme.christmas_local_hint')}` : t('theme.christmas_off'))"
            @click="toggleChristmas"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 1.5V14.5M2.4 4.75L13.6 11.25M13.6 4.75L2.4 11.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M6.2 3L8 4.4L9.8 3M6.2 13L8 11.6L9.8 13" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>

          <button
            type="button"
            class="glass-pill px-2.5 py-1 font-mono text-xs font-semibold"
            :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
            :title="isDark ? 'Light Mode' : 'Dark Mode'"
            @click="toggleTheme"
          >
            <span aria-hidden="true">{{ isDark ? '☀' : '☾' }}</span>
          </button>
          <LangToggle />
        </div>
      </div>

      <!-- ── 手机端搜索栏（sm 以下，展开时显示） ── -->
      <transition name="mobile-search-drop">
        <div
          v-if="mobileSearchOpen"
          class="sm:hidden w-full border-b"
          style="background: var(--bg-glass-strong); border-color: var(--border-glass);"
          v-click-outside="closeMobileSearch"
        >
          <div class="flex items-stretch" style="height:46px;">
            <input
              ref="mobileSearchInputEl"
              v-model="searchQuery"
              type="search"
              name="site-search-mobile"
              role="searchbox"
              :aria-expanded="searchIsOpen"
              aria-autocomplete="list"
              aria-controls="mobile-search-list"
              class="search-input flex-1 font-mono text-[13px] font-medium
                     border-r-0 border-y-0 border-l-0
                     px-4 py-0 outline-none"
              style="background: var(--bg-glass); color: var(--text-primary);"
              :placeholder="locale === 'en' ? 'Search...' : '搜索...'"
              autocomplete="off"
              autocorrect="off"
              autocapitalize="off"
              spellcheck="false"
              data-lpignore="true"
              data-1p-ignore
              data-form-type="other"
              @input="onSearchInput"
              @keydown="onMobileSearchKeydown"
            />
            <button
              class="flex-shrink-0 px-5 font-mono font-semibold text-[11px] tracking-widest uppercase border-l"
              style="background: var(--accent-soft); border-color: var(--border-glass); color: var(--accent);"
              aria-label="Search"
              @click.prevent="doSearch"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" stroke-width="2"/>
                <line x1="10" y1="10" x2="15" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>

          <!-- 手机端搜索下拉结果 -->
          <transition name="search-drop">
            <div
              v-if="searchIsOpen"
              id="mobile-search-list"
              role="listbox"
              class="border-t overflow-hidden"
              style="background: var(--bg-glass-strong); border-color: var(--border-glass);"
            >
              <ul>
                <li
                  v-for="(item, idx) in searchResults"
                  :key="idx"
                  role="option"
                  class="gs-row flex items-center gap-2.5 px-4 py-2.5 cursor-pointer border-b border-ink/8"
                  @mousedown.prevent="pickResult(item)"
                >
                  <span class="flex-shrink-0 text-[14px] w-5 text-center">{{ item.icon }}</span>
                  <div class="flex-1 min-w-0">
                    <p class="font-mono font-black text-[12px] text-ink truncate leading-tight">
                      <template v-for="(part, pi) in (locale === 'en' ? item.highlightsEn : item.highlights)" :key="pi">
                        <mark v-if="part.highlight" class="gs-highlight">{{ part.text }}</mark>
                        <span v-else>{{ part.text }}</span>
                      </template>
                    </p>
                    <p class="font-mono text-[10px] text-ink/45 truncate leading-snug mt-0.5">{{ item.desc }}</p>
                  </div>
                  <span class="flex-shrink-0 font-mono text-[8px] font-bold uppercase tracking-wider
                               px-1.5 py-0.5 border border-ink/15 text-ink/35">
                    {{ locale === 'en' ? item.typeLabel.en : item.typeLabel.zh }}
                  </span>
                </li>
                <li
                  v-if="searchResults.length === 0"
                  class="px-4 py-2.5 border-b border-ink/8"
                >
                  <p class="font-mono text-[11px] text-ink/35">{{ locale === 'en' ? 'No local results' : '暂无本地匹配' }}</p>
                </li>
                <li
                  role="option"
                  class="gs-row gs-web-row flex items-center gap-2.5 px-4 py-2.5 cursor-pointer"
                  @mousedown.prevent="doSearch"
                >
                  <svg class="flex-shrink-0 w-4 h-4 opacity-50" viewBox="0 0 16 16" fill="none">
                    <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" stroke-width="2"/>
                    <line x1="10" y1="10" x2="14.5" y2="14.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  </svg>
                  <span class="font-mono text-[11px] font-bold text-ink/55">
                    {{ locale === 'en' ? `Search "${searchQuery}" on the web` : `在网上搜索 "${searchQuery}"` }}
                  </span>
                </li>
              </ul>
            </div>
          </transition>
        </div>
      </transition>

      <!-- ── 第二行：导航分类栏 ── -->
      <nav class="w-full h-[44px] flex items-stretch" aria-label="主导航">

        <!-- 手机端右侧渐变遮罩 -->
        <span
          class="nav-fade-mask pointer-events-none absolute right-0 z-10 sm:hidden"
          style="top: 56px; height: 44px;"
          aria-hidden="true"
        ></span>

        <!-- 可横向滚动的导航链接区 -->
        <div class="nav-scroll-wrap flex-1 flex items-center overflow-x-auto scrollbar-none px-1 sm:px-3 gap-0">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="nav-item flex-shrink-0 sm:flex-1 flex flex-row items-center justify-center gap-1.5
                   font-mono font-semibold
                   text-[11px] sm:text-[12px] leading-tight
                   mx-0.5
                   border border-transparent
                   transition-colors duration-150
                   min-w-0 rounded-xl
                   min-h-[34px] px-3 sm:px-4"
            active-class="nav-item-active"
            @click="handleNavClick(link.to, $event)"
          >
            <span v-if="link.icon" class="flex-shrink-0 nav-icon" v-html="link.icon" aria-hidden="true"></span>
            <span class="whitespace-nowrap">{{ $t(link.labelKey) }}</span>
          </RouterLink>
        </div>
      </nav>

      <NavbarFairyLights v-if="isChristmas" />
    </header>

    <!-- Full-screen Nordic Winter Snowfall (Christmas mode) -->
    <ChristmasSnow v-if="isChristmas" />

    <!-- Draw Canvas Background (global) -->
    <MemphisGameBg ref="drawBgRef" @drawMode="onDrawMode" />

    <!-- Page content -->
    <main
      class="flex-1 pt-[100px] transition-all duration-500"
      :class="isDrawActive ? 'blur-[8px] brightness-[0.55]' : ''"
    >
      <RouterView v-slot="{ Component }" :key="$route.fullPath">
        <Transition name="page" mode="out-in">
          <Suspense>
            <component :is="Component" />
            <template #fallback>
              <div class="min-h-[60vh] flex items-center justify-center">
                <span class="glass-pill px-5 py-2.5 font-mono text-xs font-semibold animate-pulse" style="color: var(--text-secondary);">
                  <span class="w-1.5 h-1.5 rounded-full" style="background: var(--accent);"></span>
                  Loading...
                </span>
              </div>
            </template>
          </Suspense>
        </Transition>
      </RouterView>
    </main>

    <!-- AI Chat Widget (global, fixed) -->
    <ChatWidget />

    <!-- Cookie Consent Banner -->
    <CookieConsent />

    <!-- Developer Login Modal -->
    <DeveloperLoginModal />

    <!-- Footer -->
    <footer
      class="border-t pt-8 pb-24 px-6 transition-all duration-500"
      style="border-color: var(--border-glass);"
      :class="isDrawActive ? 'blur-[8px] brightness-[0.55]' : ''"
    >
      <div class="max-w-6xl mx-auto flex items-center justify-between font-mono text-xs" style="color: var(--text-muted);">
        <span>{{ $t('footer.copy') }}</span>
        <div class="flex items-center gap-3">
          <span class="inline-block w-2.5 h-2.5 rounded-full" style="background: var(--status-green);"></span>
          <span class="inline-block w-2.5 h-2.5 rounded-full" style="background: var(--accent);"></span>
          <span v-if="isChristmas" class="inline-block w-2.5 h-2.5 rounded-full" style="background: var(--festive-gold);"></span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import LangToggle from '@/components/LangToggle.vue'
import ChatWidget from '@/components/ChatWidget.vue'
import MemphisGameBg from '@/components/MemphisGameBg.vue'
import CookieConsent from '@/components/CookieConsent.vue'
import DeveloperLoginModal from '@/components/admin/DeveloperLoginModal.vue'
import ChristmasSnow from '@/components/ChristmasSnow.vue'
import NavbarFairyLights from '@/components/NavbarFairyLights.vue'
import { useGlobalSearch } from '@/composables/useGlobalSearch'
import { useDeveloperAuth } from '@/composables/useDeveloperAuth'
import { useTheme } from '@/composables/useTheme'

const { t, locale } = useI18n()
const router = useRouter()
const { isDeveloper, initAuth, openLoginModal, logoutDeveloper } = useDeveloperAuth()

// ── 双维度正交主题（appearance: light/dark × skin: default/christmas）──
const {
  isDark,
  isChristmas,
  isUsingLocalOverride,
  initTheme,
  toggleTheme,
  toggleChristmas,
} = useTheme()
initTheme()

// ── 搜索框动态 placeholder ──
// 语气低调、功能引导型，吸引力弱于画板 / AI agent 入口
const phLinesZh = [
  '试着搜搜「游戏项目」……',
  '搜搜「AI」，看看有什么……',
  '「实习」「产品」「Unity」……都可以',
  '想找点什么？直接输就好。',
  '搜搜「经历」或者某个关键词……',
  '「数据」「运营」「前端」……随便试试',
]
const phLinesEn = [
  'Try "game project"...',
  'Search "AI" or "product"...',
  '"Unity", "internship", "data"...',
  'Type anything to explore...',
  'Search an experience or keyword...',
  '"ops", "frontend", "research"...',
]
const phIndex     = ref(0)
const searchFocused = ref(false)
let phTimer = null

function startPhCycle() {
  const delay = 8000 + Math.random() * 6000   // 8000–14000ms
  phTimer = setTimeout(function tick() {
    const len = locale.value === 'en' ? phLinesEn.length : phLinesZh.length
    phIndex.value = (phIndex.value + 1) % len
    const next = 8000 + Math.random() * 6000
    phTimer = setTimeout(tick, next)
  }, delay)
}
function stopPhCycle() {
  if (phTimer) { clearTimeout(phTimer); phTimer = null }
}

// ── 画板模式 ──
const isDrawActive = ref(false)
const drawBgRef = ref(null)

function onDrawMode(active) {
  isDrawActive.value = active
}

// ── 全局搜索 ──
const {
  query:   searchQuery,
  results: searchResults,
  isOpen:  searchIsOpen,
  onInput: onSearchInput,
  close:   closeSearch,
  closePanel,
  submit,
  selectResult,
  getSearchEngine,
} = useGlobalSearch()

const searchInputEl       = ref(null)
const mobileSearchInputEl = ref(null)
const activeIdx           = ref(-1)   // 当前键盘选中索引（-1 = 无）
const mobileSearchOpen    = ref(false)

function toggleMobileSearch() {
  mobileSearchOpen.value = !mobileSearchOpen.value
  if (mobileSearchOpen.value) {
    // 展开后聚焦输入框
    setTimeout(() => mobileSearchInputEl.value?.focus(), 80)
  } else {
    closeSearch()
  }
}

function closeMobileSearch() {
  mobileSearchOpen.value = false
  closeSearch()
}

function onMobileSearchKeydown(e) {
  if (e.key === 'Escape') {
    closeMobileSearch()
  } else if (e.key === 'Enter') {
    e.preventDefault()
    doSearch()
    mobileSearchOpen.value = false
  }
}

// focus 时若有内容则打开
function onSearchFocus() {
  searchFocused.value = true
  stopPhCycle()
  if (searchQuery.value.trim()) onSearchInput()
}

function onSearchBlur() {
  searchFocused.value = false
  if (!searchQuery.value) startPhCycle()
}

// 点击外部关闭（不清空 query）
function closeSearchPanel() {
  closePanel()
  activeIdx.value = -1
}

function doSearch() {
  submit(router)
  activeIdx.value = -1
}

function pickResult(item) {
  selectResult(item, router)
  activeIdx.value = -1
}

// 键盘导航：↑↓ Enter Esc
function onSearchKeydown(e) {
  // 列表总条数 = 本地结果 + 1 条网页搜索
  const total = searchResults.value.length + 1

  if (e.key === 'ArrowDown') {
    if (!searchIsOpen.value) return
    e.preventDefault()
    activeIdx.value = activeIdx.value < total - 1 ? activeIdx.value + 1 : 0
  } else if (e.key === 'ArrowUp') {
    if (!searchIsOpen.value) return
    e.preventDefault()
    activeIdx.value = activeIdx.value > 0 ? activeIdx.value - 1 : total - 1
  } else if (e.key === 'Enter') {
    e.preventDefault()
    if (activeIdx.value >= 0 && activeIdx.value < searchResults.value.length) {
      pickResult(searchResults.value[activeIdx.value])
    } else {
      doSearch()
    }
  } else if (e.key === 'Escape') {
    closeSearchPanel()
    searchInputEl.value?.blur()
  }
}

// query 变化时重置键盘选中
watch(searchQuery, () => { activeIdx.value = -1 })

function handleGlobalDevShortcut(e) {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
    e.preventDefault()
    if (!isDeveloper.value) {
      openLoginModal()
    } else {
      router.push('/admin')
    }
  }
}

// 页面加载后预热 geo API，校验开发者登录态，注册快捷键
onMounted(() => {
  getSearchEngine()
  startPhCycle()
  initAuth()
  window.addEventListener('keydown', handleGlobalDevShortcut)
})

onUnmounted(() => {
  stopPhCycle()
  window.removeEventListener('keydown', handleGlobalDevShortcut)
})

// ── v-click-outside 指令（局部注册） ──
const vClickOutside = {
  mounted(el, binding) {
    el._clickOutsideHandler = (e) => {
      if (!el.contains(e.target)) binding.value(e)
    }
    document.addEventListener('pointerdown', el._clickOutsideHandler)
  },
  unmounted(el) {
    document.removeEventListener('pointerdown', el._clickOutsideHandler)
  },
}


/**
 * 导航点击拦截：画板模式下先关闭画板，再跳转目标路由
 * 排除：搜索框 input、搜索按钮、语言切换（LangToggle）
 */
function handleNavClick(to, event) {
  if (!isDrawActive.value) return // 未开画板，正常 RouterLink 跳转
  event.preventDefault()
  drawBgRef.value?.exitDrawMode()
  router.push(to)
}

// SVG 图标：全部 stroke-width:3，手绘/像素感风格
const navLinks = [
  {
    to: '/',
    labelKey: 'nav.home',
    // 像素小屋
    icon: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" class="brutalist-icon"><polyline points="1,7 7,1 13,7" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><polyline points="3,7 3,13 11,13 11,7" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><rect x="5" y="9" width="4" height="4" stroke="currentColor" stroke-width="2"/></svg>`,
  },
  {
    to: '/experience',
    labelKey: 'nav.experience',
    // 厚边公文包
    icon: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" class="brutalist-icon"><rect x="1" y="4" width="12" height="9" rx="0" stroke="currentColor" stroke-width="2.5"/><path d="M4 4V3C4 2 5 1 7 1C9 1 10 2 10 3V4" stroke="currentColor" stroke-width="2.5"/><line x1="1" y1="8" x2="13" y2="8" stroke="currentColor" stroke-width="2"/></svg>`,
  },
  {
    to: '/projects',
    labelKey: 'nav.projects',
    // 厚重方块叠加
    icon: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" class="brutalist-icon"><rect x="1" y="5" width="8" height="8" stroke="currentColor" stroke-width="2.5"/><rect x="5" y="1" width="8" height="8" stroke="currentColor" stroke-width="2.5" fill="var(--bg-canvas)"/></svg>`,
  },
  {
    to: '/gaming',
    labelKey: 'nav.gaming',
    // 像素手柄：握把轮廓 + D-Pad 十字 + 双圆按钮，两端握把微弧，清晰可辨
    icon: `<svg width="18" height="14" viewBox="0 0 18 14" fill="none" xmlns="http://www.w3.org/2000/svg" class="brutalist-icon">
      <!-- 主机体 -->
      <path d="M4 3 L14 3 L14 9 L13 11 L5 11 L4 9 Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- 左握把 -->
      <path d="M4 9 L2.5 11 L1.5 13 L4 13 L5 11" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- 右握把 -->
      <path d="M14 9 L15.5 11 L16.5 13 L14 13 L13 11" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- D-Pad 竖 -->
      <line x1="5.5" y1="5" x2="5.5" y2="9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <!-- D-Pad 横 -->
      <line x1="3.5" y1="7" x2="7.5" y2="7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <!-- A 按钮 -->
      <circle cx="13.5" cy="6" r="1.3" stroke="currentColor" stroke-width="1.8"/>
      <!-- B 按钮 -->
      <circle cx="11" cy="8" r="1.3" stroke="currentColor" stroke-width="1.8"/>
    </svg>`,
  },
  {
    to: '/resume',
    labelKey: 'nav.resume',
    // 厚边文档
    icon: `<svg width="12" height="14" viewBox="0 0 12 14" fill="none" xmlns="http://www.w3.org/2000/svg" class="brutalist-icon"><rect x="1" y="1" width="10" height="12" stroke="currentColor" stroke-width="2.5"/><line x1="3" y1="5" x2="9" y2="5" stroke="currentColor" stroke-width="2"/><line x1="3" y1="8" x2="9" y2="8" stroke="currentColor" stroke-width="2"/><line x1="3" y1="11" x2="7" y2="11" stroke="currentColor" stroke-width="2"/></svg>`,
  },
]
</script>

<style scoped>
/* ── 搜索下拉动效 ── */
.search-drop-enter-active {
  transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
}
.search-drop-leave-active {
  transition: all 0.12s ease-in;
}
.search-drop-enter-from,
.search-drop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* ── 手机端搜索栏展开动效 ── */
.mobile-search-drop-enter-active {
  transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}
.mobile-search-drop-leave-active {
  transition: all 0.15s ease-in;
  overflow: hidden;
}
.mobile-search-drop-enter-from,
.mobile-search-drop-leave-to {
  opacity: 0;
  max-height: 0;
}
.mobile-search-drop-enter-to,
.mobile-search-drop-leave-from {
  opacity: 1;
  max-height: 400px;
}

/* ── 预测下拉行样式 ── */
.gs-row {
  transition: background 0.08s ease;
}
.gs-row:hover,
.gs-row--active {
  background: var(--accent-soft);
}
.gs-row--active .font-mono,
.gs-row--active span,
.gs-row--active p {
  color: var(--text-primary) !important;
  opacity: 1 !important;
}
.gs-web-row {
  background: var(--surface-pill);
}
.gs-web-row:hover,
.gs-web-row.gs-row--active {
  background: var(--accent-soft);
}

/* 搜索词高亮 mark */
.gs-highlight {
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 700;
  padding: 0 2px;
  border-radius: 4px;
}
/* 激活行中 mark 反白 */
.gs-row--active .gs-highlight {
  background: var(--accent);
  color: #FAF9F6;
}

/* ── 全局图标规范 ── */
:deep(.brutalist-icon),
.brutalist-icon {
  display: inline-block;
  vertical-align: middle;
  stroke: currentColor;
  stroke-width: 2;
  transition: transform var(--dur-fast) var(--ease-standard);
}

/* ── Logo 标记 ── */
.logo-mark {
  text-decoration: none;
  color: inherit;
  transition: background var(--dur-fast) var(--ease-standard);
}
.logo-mark:hover {
  background: var(--accent-soft);
}
.logo-icon {
  transition: transform var(--dur-fast) var(--ease-spring);
}
.logo-mark:hover .logo-icon {
  transform: translateY(-1px) scale(1.04);
}
.logo-mark:active .logo-icon {
  transform: scale(0.96);
}

/* ── 导航链接激活态（与 design.md 暖中性 + 赤陶橙胶囊规范对齐） ── */
.nav-item {
  position: relative;
  color: var(--text-secondary);
  text-decoration: none;
}
.nav-item:not(.nav-item-active):hover {
  background: var(--bg-glass);
  color: var(--text-primary);
  border-color: var(--border-glass) !important;
}
.nav-item-active {
  border-color: var(--accent) !important;
  background: var(--accent-soft) !important;
  color: var(--accent) !important;
}

/* ── 搜索栏 ── */
.search-input {
  transition: border-color var(--dur-fast) var(--ease-standard), box-shadow var(--dur-fast) var(--ease-standard);
}
.search-input::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}
.search-input:focus {
  border-color: var(--accent) !important;
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.search-btn {
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-standard), transform var(--dur-fast) var(--ease-standard);
}

/* ── 搜索框动态 placeholder 切换动效 ── */
.ph-fade-enter-active {
  transition: opacity var(--dur-slow) var(--ease-emphasized), transform var(--dur-slow) var(--ease-emphasized);
}
.ph-fade-leave-active {
  transition: opacity var(--dur-normal) var(--ease-standard), transform var(--dur-normal) var(--ease-standard);
  position: absolute;
}
.ph-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.ph-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ── 隐藏导航横向滚动条（保留滑动功能） ── */
.nav-scroll-wrap {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.nav-scroll-wrap::-webkit-scrollbar { display: none; }

/* ── 右侧渐变遮罩，暗示可横滑 ── */
.nav-fade-mask {
  width: 40px;
  background: linear-gradient(to left, var(--bg-canvas) 0%, transparent 100%);
}

/* 手机端图标：略微缩小，保持清晰 */
@media (max-width: 639px) {
  .nav-icon :deep(svg),
  .nav-icon svg {
    width: 13px !important;
    height: 13px !important;
  }
}

/* ── 页面切换动画 ── */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.page-enter-from { opacity: 0; transform: translateY(8px); }
.page-leave-to   { opacity: 0; transform: translateY(-8px); }
</style>
