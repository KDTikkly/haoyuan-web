<template>
  <div class="min-h-screen pt-20 pb-16 px-6">
    <div class="max-w-6xl mx-auto">

      <!-- ════════════════════════════════════════════
           页面标题
      ════════════════════════════════════════════ -->
      <div class="mb-12">
        <h1 class="font-display font-black text-5xl md:text-6xl tracking-tight mb-4">
          {{ locale === 'en' ? 'Gaming Ecosystem' : '硬核游戏生态' }}
        </h1>
        <p class="font-mono text-ink/60 max-w-xl leading-relaxed" style="font-size:15px;">
          {{ locale === 'en'
            ? 'Multi-platform gaming journey: Steam library + HoYoverse/Kuro games deep dive analysis.'
            : '多平台游戏之旅：Steam 库存 + 米哈游/库洛游戏深度拆解。'
          }}
        </p>
      </div>

      <!-- ════════════════════════════════════════════
           实时数据看板（4 个可交互 Glass 统计卡片）
      ════════════════════════════════════════════ -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div
          v-for="(stat, idx) in statsDisplay"
          :key="stat.labelEn"
          class="glass-card rounded-2xl p-5 flex flex-col gap-1.5 relative overflow-hidden group cursor-pointer select-none"
          :style="activeStatIdx === idx ? { borderColor: 'var(--accent)' } : {}"
          @click.stop="toggleStat(idx)"
          role="button"
          :aria-expanded="activeStatIdx === idx"
        >
          <!-- 顶部色块装饰 -->
          <span
            class="absolute top-0 left-0 w-full transition-all duration-300"
            :class="activeStatIdx === idx ? 'h-[3px]' : 'h-[2px] opacity-60 group-hover:opacity-100'"
            :style="{ background: stat.color }"
            aria-hidden="true"
          ></span>

          <!-- 标签行 + 数据来源 badge -->
          <div class="flex items-center justify-between pt-1">
            <span class="font-mono text-[10px] uppercase tracking-wider" style="color: var(--text-muted);">
              {{ locale === 'en' ? stat.labelEn : stat.label }}
            </span>
            <span
              class="font-mono text-[9px] font-semibold px-2 py-0.5 rounded-full"
              :style="{ background: stat.color + '20', color: stat.color }"
            >{{ stat.source }}</span>
          </div>

          <!-- 加载骨架 -->
          <div v-if="stat.loading" class="flex items-end gap-1 h-12">
            <span class="font-display font-extrabold text-4xl animate-pulse bg-ink/10 rounded-xl w-20 h-10 inline-block"></span>
          </div>

          <!-- CountUp 数值 + 趋势箭头 -->
          <div v-else class="flex items-end gap-2 leading-none py-1">
            <span
              :ref="(el) => setStatRef(idx, el)"
              class="font-display font-extrabold text-3xl sm:text-4xl leading-none tabular-nums"
              :style="{ color: stat.color }"
            >{{ stat.value }}</span>
            <span
              v-if="stat.trend"
              class="font-mono text-xs font-bold mb-0.5 opacity-80 tabular-nums"
              :style="{ color: stat.color }"
            >{{ stat.trend }}</span>
          </div>

          <!-- 描述 + 展开图标 -->
          <div class="flex items-center justify-between">
            <span class="font-mono text-[10px] uppercase tracking-wider leading-tight" style="color: var(--text-secondary);">
              {{ locale === 'en' ? stat.descEn : stat.desc }}
            </span>
            <span
              class="font-mono text-[11px] font-bold rounded-full w-5 h-5 flex items-center justify-center
                     transition-transform duration-300 flex-shrink-0"
              :style="{ background: stat.color + '18', color: stat.color, transform: activeStatIdx === idx ? 'rotate(180deg)' : 'rotate(0deg)' }"
              aria-hidden="true"
            >↓</span>
          </div>
        </div>
      </div>

      <!-- ════════════════════════════════════════════
           一级功能入口：VIEW FULL LIBRARY
      ════════════════════════════════════════════ -->
      <div class="mb-8 relative">
        <button
          class="glass-card w-full flex items-center justify-center gap-3 rounded-2xl
                 font-mono font-bold uppercase tracking-widest
                 py-4 px-6 relative overflow-hidden select-none"
          style="background: var(--accent-soft); border-color: var(--accent); color: var(--accent);"
          @click="openLibraryWithGenre('all')"
          :aria-label="locale === 'en' ? 'View full game library' : '展示全部游戏库'"
        >
          <!-- 流动斜纹装饰层 -->
          <span class="stripe-overlay absolute inset-0 pointer-events-none" aria-hidden="true"></span>

          <!-- 文件夹图标 -->
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" class="relative z-10 flex-shrink-0">
            <rect x="1.5" y="5" width="15" height="11" rx="2.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M1.5 6 L1.5 4.5 C1.5 3.7 2.2 3 3 3 L6.5 3 L8 5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <line x1="5" y1="9.5" x2="13" y2="9.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
            <line x1="5" y1="12.5" x2="10" y2="12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
          </svg>

          <span class="relative z-10 text-[13px] md:text-[15px]">
            {{ locale === 'en' ? 'VIEW FULL LIBRARY' : '展示全部库' }}
          </span>

          <!-- 游戏数量角标 -->
          <span
            class="relative z-10 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full
                   text-white tabular-nums ml-1"
            style="background: var(--accent);"
          >
            {{ allGamesCount }} TITLES
          </span>

          <!-- STEAM · API badge -->
          <span
            class="relative z-10 hidden md:inline font-mono text-[9px] font-semibold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ml-auto"
            style="border-color: var(--accent); background: var(--bg-glass); color: var(--accent);"
          >
            STEAM · API + LOCAL
          </span>
        </button>
      </div>

      <!-- ════════════════════════════════════════════
           Stats 三级明细展开面板（PC 端 inline，手机端 Drawer）
      ════════════════════════════════════════════ -->
      <Transition name="stat-detail">
        <div
          v-if="activeStatIdx !== null"
          class="hidden md:block glass-card rounded-3xl mb-10 overflow-hidden max-h-[80vh] overflow-y-auto"
          style="border-color: var(--border-glass-hover);"
        >
          <!-- 面板标题栏 -->
          <div
            class="flex items-center justify-between px-6 py-3.5 border-b"
            :style="{ background: statsDisplay[activeStatIdx].color + '14', borderColor: 'var(--border-glass)' }"
          >
            <span class="font-display font-bold text-xl tracking-tight" :style="{ color: statsDisplay[activeStatIdx].color }">
              {{ locale === 'en' ? statsDisplay[activeStatIdx].labelEn : statsDisplay[activeStatIdx].label }}
              <span class="font-mono text-[11px] ml-2 uppercase tracking-wider" style="color: var(--text-tertiary);">/ BREAKDOWN</span>
            </span>
            <button
              class="glass-pill font-mono text-xs font-semibold px-3 py-1 rounded-full hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              @click.stop="activeStatIdx = null"
            >✕ {{ locale === 'en' ? 'CLOSE' : '关闭' }}</button>
          </div>

          <!-- 明细内容 -->
          <div class="p-6">
            <!-- 0: 总时长 -->
            <template v-if="activeStatIdx === 0">
              <div
                class="grid grid-cols-1 gap-4"
                :class="hoursBreakdown.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'"
              >
                <div
                  v-for="item in hoursBreakdown"
                  :key="item.label"
                  class="rounded-2xl border p-4 relative overflow-hidden"
                  style="border-color: var(--border-glass); background: var(--surface-pill);"
                >
                  <div
                    class="absolute top-0 left-0 h-full transition-all duration-700"
                    :style="{ width: item.pct + '%', background: item.color + '18' }"
                  ></div>
                  <div class="relative z-10">
                    <div class="flex items-center justify-between mb-2">
                      <span class="font-mono text-[10px] font-bold uppercase tracking-wider" style="color: var(--text-secondary);">{{ item.label }}</span>
                      <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums"
                            :style="{ background: item.color + '24', color: item.color }">{{ item.pct }}%</span>
                    </div>
                    <span class="font-display font-extrabold text-3xl tabular-nums" :style="{ color: item.color }">{{ item.hours.toLocaleString() }}h</span>
                    <p class="font-mono text-[10px] uppercase tracking-wider mt-1" style="color: var(--text-tertiary);">{{ item.desc }}</p>
                  </div>
                </div>
              </div>
              <!-- 进度条 -->
              <div class="mt-4 flex h-2.5 rounded-full overflow-hidden" style="background: var(--border-glass);">
                <div
                  v-for="item in hoursBreakdown"
                  :key="item.label + '-bar'"
                  :style="{ width: item.pct + '%', background: item.color }"
                  class="transition-all duration-700 first:rounded-l-full last:rounded-r-full"
                ></div>
              </div>
            </template>

            <!-- 1: 游玩品类（全平台动态同步：Steam 126 款 + 本地存档） -->
            <template v-if="activeStatIdx === 1">
              <div class="flex flex-wrap gap-2.5">
                <button
                  v-for="genre in genreBreakdown"
                  :key="genre.id"
                  class="glass-pill rounded-full flex items-center gap-2 px-3.5 py-2
                         hover:border-[var(--accent)] transition-all duration-150 cursor-pointer"
                  @click.stop="openLibraryWithGenre(genre.id)"
                  :title="locale === 'en' ? `Filter ${genre.labelEn} in Full Library` : `在全部库中筛选「${genre.label}」`"
                >
                  <span
                    class="w-2 h-2 rounded-full flex-shrink-0"
                    :style="{ background: genre.color }"
                  ></span>
                  <span class="font-mono text-[11px] font-semibold uppercase tracking-wider" style="color: var(--text-primary);">
                    {{ locale === 'en' ? genre.labelEn : genre.label }}
                  </span>
                  <span
                    class="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums"
                    :style="{ background: genre.color + '20', color: genre.color }"
                  >{{ genre.count }}</span>
                </button>
              </div>
              <p class="font-mono text-[10px] uppercase tracking-widest mt-4" style="color: var(--text-tertiary);">
                {{ locale === 'en'
                  ? `${totalGenres} dynamic genres synced across Steam & local library · Click any genre to browse`
                  : `已动态同步 Steam 与本地共 ${totalGenres} 个真实品类 · 点击任意品类可筛选全部库` }}
              </p>
            </template>

            <!-- 2: 代表作品（按实际非空平台动态分组） -->
            <template v-if="activeStatIdx === 2">
              <div
                class="grid grid-cols-1 gap-4"
                :class="gamesBreakdown.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'"
              >
                <div
                  v-for="platform in gamesBreakdown"
                  :key="platform.name"
                  class="rounded-2xl border p-4"
                  style="border-color: var(--border-glass); background: var(--surface-pill);"
                >
                  <div class="flex items-center justify-between mb-3">
                    <span class="font-mono text-[10px] font-bold uppercase tracking-wider" :style="{ color: platform.color }">{{ platform.name }}</span>
                    <span class="font-display font-extrabold text-2xl tabular-nums" :style="{ color: platform.color }">{{ platform.count }}</span>
                  </div>
                  <div class="w-full h-2 rounded-full overflow-hidden" style="background: var(--border-glass);">
                    <div
                      class="h-full rounded-full transition-all duration-700"
                      :style="{ width: Math.max((platform.count / Math.max(totalGamesCount, 1)) * 100, 3) + '%', background: platform.color }"
                    ></div>
                  </div>
                  <p class="font-mono text-[10px] uppercase tracking-wider mt-2" style="color: var(--text-tertiary);">{{ platform.desc }}</p>
                </div>
              </div>
            </template>

            <!-- 3: 深度拆解 -->
            <template v-if="activeStatIdx === 3">
              <div class="space-y-2.5">
                <div
                  v-for="game in insightGames"
                  :key="game.id"
                  class="flex items-center gap-3 rounded-2xl border p-3.5
                         hover:border-[var(--accent)] transition-colors cursor-pointer"
                  style="border-color: var(--border-glass); background: var(--surface-pill);"
                  @click.stop="selectedGame = game"
                >
                  <span
                    class="w-1.5 rounded-full flex-shrink-0 self-stretch min-h-[24px]"
                    :style="{ background: game.accentColor || 'var(--accent)' }"
                  ></span>
                  <div class="flex-1 min-w-0">
                    <p class="font-display font-bold text-sm tracking-tight truncate" style="color: var(--text-primary);">
                      {{ locale === 'en' ? game.titleEn : game.title }}
                    </p>
                    <p class="font-mono text-[10px] uppercase tracking-wider" style="color: var(--text-tertiary);">{{ game.platform }}</p>
                  </div>
                  <span class="glass-pill active font-mono text-[9px] font-semibold px-2.5 py-0.5 rounded-full uppercase flex-shrink-0">
                    PM INSIGHT
                  </span>
                  <span class="font-mono text-xs" style="color: var(--text-tertiary);">→</span>
                </div>
              </div>
              <p class="font-mono text-[10px] uppercase tracking-widest mt-4" style="color: var(--text-tertiary);">
                {{ locale === 'en' ? 'Click any game to view teardown report' : '点击任意游戏查看产品拆解报告' }}
              </p>
            </template>
          </div>
        </div>
      </Transition>

      <!-- ════════════════════════════════════════════
           Steam 错误提示
      ════════════════════════════════════════════ -->
      <Transition name="fade-in">
        <div
          v-if="steamError"
          class="rounded-2xl border border-red-400/40 bg-red-500/10 p-4 mb-8 flex items-start gap-3"
        >
          <span class="text-red-500 text-xl">⚠️</span>
          <div>
            <p class="font-display font-bold text-sm mb-1" style="color: var(--text-primary);">
              {{ locale === 'en' ? 'Steam Data Unavailable' : 'Steam 数据不可用' }}
            </p>
            <p class="font-mono text-xs" style="color: var(--text-secondary);">{{ steamError }}</p>
          </div>
        </div>
      </Transition>

      <!-- ════════════════════════════════════════════
           Section 1：☁️ CLOUD SYNCED（Steam 近期 + 热门 6 款展示）
      ════════════════════════════════════════════ -->
      <div v-if="featuredSteamGames.length > 0 || steamLoading" class="mb-16">
        <!-- Section 大标题 -->
        <div v-reveal="0" class="flex items-center gap-4 mb-6">
          <h2 class="glass-card rounded-2xl flex items-center gap-3 font-display font-bold text-2xl md:text-3xl tracking-tight px-4 py-2.5" style="color: var(--text-primary);">
            <svg width="30" height="24" viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg" class="flex-shrink-0" aria-hidden="true">
              <path d="M8 22C4.5 22 2 19.5 2 16C2 13 4 10.5 7 10C7.5 6 10.5 3 14.5 3C17 3 19.2 4.2 20.6 6C21.4 5.4 22.4 5 23.5 5C26.5 5 29 7.5 29 10.5C29 10.7 29 10.9 28.98 11.1C30.5 11.7 32 13.2 32 15.5C32 18.5 29.5 21 26.5 21L8 22Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>
              <line x1="14" y1="22" x2="14" y2="27" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
              <line x1="18" y1="22" x2="18" y2="27" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
              <line x1="22" y1="22" x2="22" y2="27" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
            </svg>
            {{ locale === 'en' ? 'Cloud Synced' : '云端链路' }}
          </h2>
          <div class="flex-1 h-px" style="background: var(--border-glass);"></div>
          <span class="glass-pill active font-mono text-[10px] font-semibold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full animate-pulse" style="background: var(--status-green);"></span>
            STEAM · TOP {{ featuredSteamGames.length || 6 }}
          </span>
        </div>

        <!-- Steam 加载骨架 -->
        <div v-if="steamLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="n in 6"
            :key="`skel-${n}`"
            class="glass-card rounded-2xl h-[320px] animate-pulse"
          ></div>
        </div>

        <!-- Steam 卡片网格（6 款：近期游玩优先 + 总时长 Top 补齐，点击触发向前放大 Spotlight 浮层） -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="(game, idx) in featuredSteamGames"
            :key="`steam-${game.appid}`"
            v-reveal="idx * 50"
            v-ambient-glow
            class="steam-card glass-card rounded-2xl group overflow-hidden cursor-pointer select-none flex flex-col"
            :class="{ 'opacity-40 scale-[0.98]': activeSteamGame?.appid === game.appid }"
            @click="openSteamSpotlight(game, $event)"
            role="button"
            tabindex="0"
            @keydown.enter.prevent="openSteamSpotlight(game, $event)"
            @keydown.space.prevent="openSteamSpotlight(game, $event)"
            :aria-label="`${game.name} — ${locale === 'en' ? 'Open details' : '点击查看详情'}`"
          >
            <!-- ── Cover ── -->
            <div class="relative h-44 overflow-hidden border-b flex-shrink-0" style="border-color: var(--border-glass);">
              <img
                v-if="game.cover && !steamCoverFailed[game.appid]"
                :src="game.cover"
                :alt="game.name"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                @error="onSteamCoverError(game.appid)"
              />
              <img
                v-else-if="steamCoverFailed[game.appid] && steamFallbackImages[game.appid]"
                :src="steamFallbackImages[game.appid]"
                :alt="game.name"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div v-else class="w-full h-full bg-[#2979FF]/15 flex items-center justify-center">
                <span class="font-display font-bold text-3xl opacity-30">STEAM</span>
              </div>
              <!-- Status Badge (左上) -->
              <span
                class="absolute top-2.5 left-2.5 font-mono text-[9px] font-semibold px-2.5 py-0.5 rounded-full
                       backdrop-blur-md border uppercase tracking-wider flex items-center gap-1.5"
                :class="game.isRecent
                  ? 'bg-emerald-950/70 text-emerald-300 border-emerald-400/30'
                  : 'bg-black/60 text-white/90 border-white/20'"
              >
                <span v-if="game.isRecent" class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                {{ game.isRecent ? (locale === 'en' ? 'RECENT' : '近期在玩') : (locale === 'en' ? 'TOP PLAYED' : '高时长') }}
              </span>
              <!-- Platform Badge (右上) -->
              <span class="absolute top-2.5 right-2.5 font-mono text-[9px] font-semibold px-2.5 py-0.5 rounded-full
                           bg-black/60 text-white border border-white/20 backdrop-blur-md">
                STEAM
              </span>
              <!-- 展开提示角标（右下） -->
              <span
                class="absolute bottom-2.5 right-2.5 font-mono text-[9px] font-semibold px-2.5 py-0.5 rounded-full
                       bg-black/65 text-white border border-white/20 backdrop-blur-md uppercase tracking-wider
                       opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                aria-hidden="true"
              >↗ {{ locale === 'en' ? 'INSPECT' : '查看详情' }}</span>
            </div>

            <!-- ── Content: 标题 + 品类标签 + 基础 Stats ── -->
            <div class="p-4 flex flex-col flex-1">
              <!-- 标题行 + 放大指示器 -->
              <div class="flex items-start justify-between gap-2 mb-2">
                <h3 class="font-display font-bold text-lg tracking-tight leading-snug line-clamp-1 flex-1" style="color: var(--text-primary);">
                  {{ game.name }}
                </h3>
                <span
                  class="flex-shrink-0 mt-0.5 w-6 h-6 rounded-full border flex items-center justify-center
                         transition-all duration-200 group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]"
                  style="border-color: var(--border-glass); color: var(--text-secondary);"
                  aria-hidden="true"
                >
                  <span class="text-[10px] font-bold leading-none">↗</span>
                </span>
              </div>

              <!-- 同步的动态品类标签 -->
              <div v-if="game.genres.length > 0" class="flex flex-wrap gap-1.5 mb-3">
                <span
                  v-for="genre in game.genres.slice(0, 2)"
                  :key="genre"
                  class="font-mono text-[9px] font-semibold px-2 py-0.5 rounded-full border uppercase tracking-wider"
                  :style="{
                    background: getGenreColor(genre) + '16',
                    borderColor: getGenreColor(genre) + '38',
                    color: getGenreColor(genre),
                  }"
                >{{ getGenreLabel(genre, locale) }}</span>
              </div>

              <!-- 分割线 -->
              <div class="w-full border-b border-dashed mb-3 mt-auto" style="border-color: var(--border-glass);"></div>

              <!-- 基础 Stats：近两周（或最近游玩） + 总时长 -->
              <div class="grid grid-cols-2 gap-2">
                <div v-if="game.playtime_2weeks > 0" class="flex flex-col gap-0.5 relative pl-2.5">
                  <span class="absolute left-0 top-0.5 bottom-0.5 w-[2px] rounded-full bg-[#FF6B6B]"></span>
                  <span class="font-mono text-[9px] uppercase tracking-wide" style="color: var(--text-tertiary);">
                    {{ locale === 'en' ? 'Past 2 Weeks' : '近两周' }}
                  </span>
                  <span class="font-display font-bold text-sm text-[#FF6B6B] tabular-nums">
                    {{ (game.playtime_2weeks / 60).toFixed(1) }}h
                  </span>
                </div>
                <div v-else class="flex flex-col gap-0.5 relative pl-2.5">
                  <span class="absolute left-0 top-0.5 bottom-0.5 w-[2px] rounded-full" style="background: var(--accent);"></span>
                  <span class="font-mono text-[9px] uppercase tracking-wide" style="color: var(--text-tertiary);">
                    {{ locale === 'en' ? 'Last Played' : '最近游玩' }}
                  </span>
                  <span class="font-display font-bold text-sm tabular-nums" style="color: var(--text-primary);">
                    {{ game.rtime_last_played ? daysAgo(game.rtime_last_played) : '—' }}
                  </span>
                </div>
                <div class="flex flex-col gap-0.5 relative pl-2.5">
                  <span class="absolute left-0 top-0.5 bottom-0.5 w-[2px] rounded-full bg-[#2979FF]"></span>
                  <span class="font-mono text-[9px] uppercase tracking-wide" style="color: var(--text-tertiary);">
                    {{ locale === 'en' ? 'Total' : '总时长' }}
                  </span>
                  <span class="font-display font-bold text-sm text-[#2979FF] tabular-nums">
                    {{ (game.playtime_forever / 60).toFixed(1) }}h
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ════════════════════════════════════════════
           Telegram / App Store 风格「向前放大」Steam Spotlight 浮层
      ════════════════════════════════════════════ -->
      <Teleport to="body">
        <Transition name="steam-spotlight">
          <div
            v-if="activeSteamGame"
            class="fixed inset-0 z-[260] flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            :aria-label="activeSteamGame.name"
          >
            <!-- 背景毛玻璃遮罩 -->
            <div
              class="spotlight-backdrop absolute inset-0 bg-black/55 backdrop-blur-md"
              @click="closeSteamSpotlight"
              aria-hidden="true"
            ></div>

            <!-- 居中放大卡片（FLIP 共享位置缩放） -->
            <div
              class="spotlight-card glass-modal relative z-10 w-full max-w-lg rounded-3xl border overflow-hidden max-h-[88dvh] flex flex-col"
              :style="[spotlightFlipStyle, { borderColor: 'var(--border-glass-hover)' }]"
              @click.stop
            >
              <!-- 封面头图 -->
              <div class="relative h-52 sm:h-56 overflow-hidden border-b flex-shrink-0" style="border-color: var(--border-glass);">
                <img
                  v-if="activeSteamGame.cover && !steamCoverFailed[activeSteamGame.appid]"
                  :src="activeSteamGame.cover"
                  :alt="activeSteamGame.name"
                  class="w-full h-full object-cover"
                  @error="onSteamCoverError(activeSteamGame.appid)"
                />
                <img
                  v-else-if="steamCoverFailed[activeSteamGame.appid] && steamFallbackImages[activeSteamGame.appid]"
                  :src="steamFallbackImages[activeSteamGame.appid]"
                  :alt="activeSteamGame.name"
                  class="w-full h-full object-cover"
                />
                <div v-else class="w-full h-full bg-[#2979FF]/20 flex items-center justify-center">
                  <span class="font-display font-bold text-3xl opacity-35">STEAM</span>
                </div>

                <!-- 渐变底色 + 标题 -->
                <div class="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
                  <div class="flex items-center gap-2 mb-1.5">
                    <span
                      class="font-mono text-[9px] font-semibold px-2.5 py-0.5 rounded-full backdrop-blur-md border uppercase tracking-wider flex items-center gap-1.5"
                      :class="activeSteamGame.isRecent
                        ? 'bg-emerald-950/75 text-emerald-300 border-emerald-400/30'
                        : 'bg-black/60 text-white/90 border-white/20'"
                    >
                      <span v-if="activeSteamGame.isRecent" class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      {{ activeSteamGame.isRecent ? (locale === 'en' ? 'RECENT' : '近期在玩') : (locale === 'en' ? 'TOP PLAYED' : '高时长') }}
                    </span>
                    <span class="font-mono text-[9px] font-semibold px-2.5 py-0.5 rounded-full bg-black/60 text-white border border-white/20 backdrop-blur-md">
                      STEAM · #{{ activeSteamGame.appid }}
                    </span>
                  </div>
                  <h3 class="font-display font-extrabold text-2xl text-white leading-tight drop-shadow">
                    {{ activeSteamGame.name }}
                  </h3>
                </div>

                <!-- 关闭按钮 -->
                <button
                  @click="closeSteamSpotlight"
                  class="glass-pill absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center
                         font-bold text-sm hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  :aria-label="locale === 'en' ? 'Close' : '关闭'"
                >✕</button>
              </div>

              <!-- 详情主体 -->
              <div class="p-5 sm:p-6 overflow-y-auto flex flex-col gap-4">
                <!-- 品类标签 -->
                <div v-if="activeSteamGame.genres.length > 0" class="flex flex-wrap gap-2">
                  <button
                    v-for="genre in activeSteamGame.genres"
                    :key="genre"
                    class="font-mono text-[10px] font-semibold px-3 py-1 rounded-full border uppercase tracking-wider
                           hover:scale-[1.03] transition-transform cursor-pointer"
                    :style="{
                      background: getGenreColor(genre) + '16',
                      borderColor: getGenreColor(genre) + '40',
                      color: getGenreColor(genre),
                    }"
                    @click="closeSteamSpotlight(); openLibraryWithGenre(genre)"
                  >{{ getGenreLabel(genre, locale) }}</button>
                </div>

                <!-- 核心统计卡片 -->
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div class="rounded-2xl border p-3.5" style="border-color: var(--border-glass); background: var(--surface-pill);">
                    <span class="font-mono text-[9px] uppercase tracking-wider block mb-1" style="color: var(--text-tertiary);">
                      {{ locale === 'en' ? 'Total Playtime' : '总游玩时长' }}
                    </span>
                    <span class="font-display font-extrabold text-xl text-[#2979FF] tabular-nums">
                      {{ (activeSteamGame.playtime_forever / 60).toFixed(1) }}h
                    </span>
                  </div>
                  <div class="rounded-2xl border p-3.5" style="border-color: var(--border-glass); background: var(--surface-pill);">
                    <span class="font-mono text-[9px] uppercase tracking-wider block mb-1" style="color: var(--text-tertiary);">
                      {{ activeSteamGame.playtime_2weeks > 0 ? (locale === 'en' ? 'Past 2 Weeks' : '近两周') : (locale === 'en' ? 'Last Played' : '最近游玩') }}
                    </span>
                    <span
                      v-if="activeSteamGame.playtime_2weeks > 0"
                      class="font-display font-extrabold text-xl text-[#FF6B6B] tabular-nums"
                    >
                      {{ (activeSteamGame.playtime_2weeks / 60).toFixed(1) }}h
                    </span>
                    <span v-else class="font-display font-bold text-lg tabular-nums" style="color: var(--text-primary);">
                      {{ activeSteamGame.rtime_last_played ? daysAgo(activeSteamGame.rtime_last_played) : '—' }}
                    </span>
                  </div>
                  <div
                    v-if="activeSteamGame.rtime_last_played && activeSteamGame.rtime_last_played > 0"
                    class="rounded-2xl border p-3.5 col-span-2 sm:col-span-1"
                    style="border-color: var(--border-glass); background: var(--surface-pill);"
                  >
                    <span class="font-mono text-[9px] uppercase tracking-wider block mb-1" style="color: var(--text-tertiary);">
                      {{ locale === 'en' ? 'Last Session' : '上次游玩日期' }}
                    </span>
                    <span class="font-mono font-bold text-sm tabular-nums" style="color: var(--text-primary);">
                      {{ formatLastPlayed(activeSteamGame.rtime_last_played) }}
                    </span>
                  </div>
                </div>

                <!-- 时长细分（有近两周数据时显示） -->
                <div v-if="activeSteamGame.playtime_2weeks > 0" class="rounded-2xl border p-4" style="border-color: var(--border-glass); background: var(--surface-pill);">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-mono text-[9px] font-semibold uppercase tracking-widest" style="color: var(--text-tertiary);">
                      {{ locale === 'en' ? 'RECENT SHARE' : '近期投入占比' }}
                    </span>
                    <span class="font-mono text-[10px] font-bold text-[#FF6B6B] tabular-nums">
                      {{ activeSteamGame.playtime_forever > 0 ? Math.min(Math.round((activeSteamGame.playtime_2weeks / activeSteamGame.playtime_forever) * 100), 100) : 0 }}%
                    </span>
                  </div>
                  <div class="flex h-2 rounded-full overflow-hidden mb-2" style="background: var(--border-glass);">
                    <div
                      class="bg-[#FF6B6B] rounded-full transition-all duration-700"
                      :style="{ width: activeSteamGame.playtime_forever > 0
                        ? Math.min((activeSteamGame.playtime_2weeks / activeSteamGame.playtime_forever) * 100, 100) + '%'
                        : '0%' }"
                    ></div>
                  </div>
                  <div class="flex justify-between font-mono text-[10px] tabular-nums">
                    <span class="text-[#FF6B6B] font-semibold">
                      {{ locale === 'en' ? '2 Weeks' : '近两周' }} {{ (activeSteamGame.playtime_2weeks / 60).toFixed(1) }}h
                    </span>
                    <span class="text-[#2979FF] font-semibold">
                      {{ locale === 'en' ? 'All Time' : '总计' }} {{ (activeSteamGame.playtime_forever / 60).toFixed(1) }}h
                    </span>
                  </div>
                </div>

                <!-- 成就进度 -->
                <div class="rounded-2xl border p-4" style="border-color: var(--border-glass); background: var(--surface-pill);">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-mono text-[9px] font-semibold uppercase tracking-widest" style="color: var(--text-tertiary);">
                      {{ locale === 'en' ? 'ACHIEVEMENTS' : 'Steam 成就进度' }}
                    </span>
                    <span
                      v-if="steamAchievements[activeSteamGame.appid]?.loading"
                      class="font-mono text-[9px] animate-pulse uppercase"
                      style="color: var(--text-tertiary);"
                    >SYNCING...</span>
                  </div>

                  <div
                    v-if="steamAchievements[activeSteamGame.appid]?.loading"
                    class="h-8 rounded-xl animate-pulse flex items-center px-3"
                    style="background: var(--border-glass);"
                  >
                    <span class="font-mono text-[9px] uppercase tracking-widest" style="color: var(--text-tertiary);">FETCHING ACHIEVEMENTS...</span>
                  </div>

                  <div
                    v-else-if="steamAchievements[activeSteamGame.appid]?.total === 0"
                    class="font-mono text-xs"
                    style="color: var(--text-tertiary);"
                  >
                    {{ locale === 'en' ? 'No Steam achievement system for this title.' : '该作品暂无 Steam 成就系统' }}
                  </div>

                  <div v-else-if="steamAchievements[activeSteamGame.appid]">
                    <div class="flex h-2.5 rounded-full overflow-hidden mb-2.5" style="background: var(--border-glass);">
                      <div
                        class="rounded-full transition-all duration-700"
                        :style="{
                          width: steamAchievements[activeSteamGame.appid].pct + '%',
                          background: steamAchievements[activeSteamGame.appid].pct >= 100
                            ? '#10B981'
                            : steamAchievements[activeSteamGame.appid].pct >= 50
                              ? '#F59E0B'
                              : '#2979FF'
                        }"
                      ></div>
                    </div>
                    <div class="flex items-center justify-between">
                      <div class="flex items-baseline gap-1.5">
                        <span
                          class="font-display font-extrabold text-2xl leading-none tabular-nums"
                          :style="{
                            color: steamAchievements[activeSteamGame.appid].pct >= 100
                              ? '#10B981'
                              : steamAchievements[activeSteamGame.appid].pct >= 50
                                ? '#F59E0B'
                                : '#2979FF'
                          }"
                        >{{ steamAchievements[activeSteamGame.appid].unlocked }}</span>
                        <span class="font-mono text-[11px] tabular-nums" style="color: var(--text-tertiary);">
                          / {{ steamAchievements[activeSteamGame.appid].total }} {{ locale === 'en' ? 'unlocked' : '已解锁' }}
                        </span>
                      </div>
                      <span
                        class="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums"
                        :style="{
                          background: steamAchievements[activeSteamGame.appid].pct >= 100
                            ? 'rgba(16, 185, 129, 0.16)'
                            : 'rgba(41, 121, 255, 0.14)',
                          color: steamAchievements[activeSteamGame.appid].pct >= 100
                            ? '#10B981'
                            : '#2979FF'
                        }"
                      >{{ steamAchievements[activeSteamGame.appid].pct }}%</span>
                    </div>
                  </div>
                </div>

                <!-- 底部操作栏 -->
                <div class="flex items-center justify-between gap-3 pt-1">
                  <a
                    :href="`https://store.steampowered.com/app/${activeSteamGame.appid}`"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="flex-1 text-center font-mono text-xs font-semibold uppercase tracking-wider px-5 py-3
                           rounded-xl text-white inline-flex items-center justify-center gap-2
                           hover:opacity-90 transition-opacity"
                    style="background: var(--accent);"
                  >
                    ↗ {{ locale === 'en' ? 'Open in Steam Store' : '前往 Steam 商店页' }}
                  </a>
                  <button
                    @click="closeSteamSpotlight"
                    class="glass-pill px-4 py-3 rounded-xl font-mono text-xs font-semibold"
                  >
                    {{ locale === 'en' ? 'Close' : '关闭' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>

      <!-- ════════════════════════════════════════════
           Section 2：💾 LOCAL ARCHIVE（原：本地全栖战绩）
      ════════════════════════════════════════════ -->
      <div v-if="localGames.length > 0 || gamesLoading" class="mb-16">
        <!-- Section 大标题 -->
        <div class="flex items-center gap-4 mb-6">
          <h2 class="glass-card rounded-2xl flex items-center gap-3 font-display font-bold text-2xl md:text-3xl tracking-tight px-4 py-2.5" style="color: var(--text-primary);">
            <svg width="24" height="26" viewBox="0 0 28 30" fill="none" xmlns="http://www.w3.org/2000/svg" class="flex-shrink-0" aria-hidden="true">
              <rect x="2" y="1" width="24" height="28" rx="4" stroke="var(--accent)" stroke-width="2"/>
              <rect x="6" y="1" width="14" height="10" rx="2" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
              <rect x="16" y="2" width="3" height="7" rx="1" fill="var(--bg-canvas)" stroke="var(--accent)" stroke-width="1.4"/>
              <rect x="7" y="16" width="14" height="10" rx="3" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
              <circle cx="14" cy="21" r="2.5" fill="var(--accent)"/>
            </svg>
            {{ locale === 'en' ? 'Local Archive' : '本地存档' }}
          </h2>
          <div class="flex-1 h-px" style="background: var(--border-glass);"></div>
          <span class="glass-pill font-mono text-[10px] font-semibold px-3 py-1 uppercase tracking-wider" style="color: var(--text-secondary);">
            OFFLINE · JSON
          </span>
        </div>

        <!-- 本地游戏卡片网格 -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <GameCard
            v-for="game in localGames"
            :key="game.id"
            :game="game"
            @click="selectedGame = $event"
          />
        </div>
      </div>

      <!-- ════════════════════════════════════════════
           Empty State（两个数据源均为空）
      ════════════════════════════════════════════ -->
      <Transition name="fade-in">
        <div
          v-if="!steamLoading && !gamesLoading && featuredSteamGames.length === 0 && localGames.length === 0"
          class="text-center py-20"
        >
          <span class="font-display font-extrabold text-6xl opacity-20">∅</span>
          <p class="font-mono text-sm mt-4" style="color: var(--text-tertiary);">
            {{ locale === 'en' ? 'No games data available' : '暂无游戏数据' }}
          </p>
        </div>
      </Transition>
    </div>

    <!-- ════════════════════════════════════════════
         手机端统计明细 — 右侧全屏侧滑面板（md 以下专用）
    ════════════════════════════════════════════ -->
    <Teleport to="body">
      <Transition name="stat-drawer">
        <div
          v-if="activeStatIdx !== null"
          class="fixed inset-0 z-[200] md:hidden"
          role="dialog"
          :aria-label="activeStatIdx !== null ? (locale === 'en' ? statsDisplay[activeStatIdx].labelEn : statsDisplay[activeStatIdx].label) : ''"
          aria-modal="true"
        >
          <!-- 背景遮罩 -->
          <div
            class="stat-drawer-backdrop absolute inset-0 bg-black/50 backdrop-blur-sm"
            @click="activeStatIdx = null"
            aria-hidden="true"
          />

          <!-- 右侧抽屉面板 -->
          <div
            class="stat-drawer-panel glass-modal absolute right-0 top-0 bottom-0 w-[88vw] max-w-[360px]
                   rounded-l-3xl border-l flex flex-col overflow-hidden"
            style="border-color: var(--border-glass);"
            @click.stop
          >
            <!-- ── 顶部色条 + 标题栏 ── -->
            <div
              class="flex-shrink-0 border-b"
              :style="{ background: statsDisplay[activeStatIdx].color + '12', borderColor: 'var(--border-glass)' }"
            >
              <!-- 色条 -->
              <div class="h-[4px] w-full" :style="{ background: statsDisplay[activeStatIdx].color }"></div>

              <!-- 标题行 -->
              <div class="flex items-center justify-between px-5 pt-4 pb-3">
                <div class="flex flex-col gap-0.5">
                  <span class="font-mono text-[9px] uppercase tracking-widest" style="color: var(--text-tertiary);">BREAKDOWN</span>
                  <span class="font-display font-extrabold text-2xl tracking-tight leading-tight"
                        :style="{ color: statsDisplay[activeStatIdx].color }">
                    {{ locale === 'en' ? statsDisplay[activeStatIdx].labelEn : statsDisplay[activeStatIdx].label }}
                  </span>
                </div>
                <!-- 数值展示 -->
                <div class="flex flex-col items-end gap-1.5">
                  <span class="font-display font-black text-3xl leading-none tabular-nums"
                        :style="{ color: statsDisplay[activeStatIdx].color }">
                    {{ statsDisplay[activeStatIdx].value }}
                  </span>
                  <button
                    class="glass-pill font-mono text-[10px] font-semibold px-2.5 py-1 rounded-full
                           hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                    @click.stop="activeStatIdx = null"
                    aria-label="关闭"
                  >✕ {{ locale === 'en' ? 'CLOSE' : '关闭' }}</button>
                </div>
              </div>

              <!-- 数据来源标签行 -->
              <div class="flex items-center gap-2 px-5 pb-3">
                <span class="font-mono text-[9px] font-semibold px-2 py-0.5 rounded-full border uppercase tracking-wider"
                      :style="{ borderColor: statsDisplay[activeStatIdx].color + '50', color: statsDisplay[activeStatIdx].color, background: statsDisplay[activeStatIdx].color + '18' }">
                  {{ statsDisplay[activeStatIdx].source }}
                </span>
                <span class="font-mono text-[9px] uppercase tracking-wider" style="color: var(--text-tertiary);">
                  {{ locale === 'en' ? statsDisplay[activeStatIdx].descEn : statsDisplay[activeStatIdx].desc }}
                </span>
              </div>
            </div>

            <!-- ── 滚动内容区 ── -->
            <div class="flex-1 overflow-y-auto overscroll-contain px-5 py-5 space-y-4">

              <!-- 0: 总时长 -->
              <template v-if="activeStatIdx === 0">
                <div class="flex h-2.5 rounded-full overflow-hidden mb-1" style="background: var(--border-glass);">
                  <div
                    v-for="item in hoursBreakdown"
                    :key="item.label + '-bar'"
                    :style="{ width: item.pct + '%', background: item.color }"
                    class="transition-all duration-700 first:rounded-l-full last:rounded-r-full"
                  ></div>
                </div>
                <div class="flex flex-wrap items-center gap-3 mb-3">
                  <div v-for="item in hoursBreakdown" :key="item.label + '-legend'" class="flex items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" :style="{ background: item.color }"></span>
                    <span class="font-mono text-[9px] uppercase" style="color: var(--text-secondary);">{{ item.label }}</span>
                  </div>
                </div>

                <div
                  v-for="item in hoursBreakdown"
                  :key="item.label"
                  class="rounded-2xl border p-4 relative overflow-hidden"
                  style="border-color: var(--border-glass); background: var(--surface-pill);"
                >
                  <div
                    class="absolute top-0 left-0 bottom-0 transition-all duration-700"
                    :style="{ width: item.pct + '%', background: item.color + '1A' }"
                  ></div>
                  <div class="relative z-10 flex items-center justify-between">
                    <div>
                      <p class="font-mono text-[10px] font-bold uppercase tracking-wider mb-1" style="color: var(--text-secondary);">{{ item.label }}</p>
                      <span class="font-display font-extrabold text-3xl leading-none tabular-nums" :style="{ color: item.color }">{{ item.hours.toLocaleString() }}h</span>
                      <p class="font-mono text-[9px] uppercase tracking-wider mt-1" style="color: var(--text-tertiary);">{{ item.desc }}</p>
                    </div>
                    <span class="font-mono text-lg font-bold opacity-80 tabular-nums" :style="{ color: item.color }">
                      {{ item.pct }}%
                    </span>
                  </div>
                </div>
              </template>

              <!-- 1: 游玩品类 -->
              <template v-if="activeStatIdx === 1">
                <div class="grid grid-cols-2 gap-2">
                  <button
                    v-for="genre in genreBreakdown"
                    :key="genre.id"
                    class="glass-pill rounded-2xl flex items-center gap-2 px-3 py-2.5 text-left"
                    @click.stop="activeStatIdx = null; openLibraryWithGenre(genre.id)"
                  >
                    <span class="w-2 h-2 rounded-full flex-shrink-0" :style="{ background: genre.color }"></span>
                    <div class="flex-1 min-w-0">
                      <p class="font-mono text-[10px] font-semibold uppercase tracking-wide truncate" style="color: var(--text-primary);">
                        {{ locale === 'en' ? genre.labelEn : genre.label }}
                      </p>
                    </div>
                    <span
                      class="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0 tabular-nums"
                      :style="{ background: genre.color + '20', color: genre.color }"
                    >{{ genre.count }}</span>
                  </button>
                </div>
                <p class="font-mono text-[9px] uppercase tracking-widest pt-2" style="color: var(--text-tertiary);">
                  {{ locale === 'en' ? `${totalGenres} synced genres across Steam & local` : `已动态同步 ${totalGenres} 个真实品类` }}
                </p>
              </template>

              <!-- 2: 代表作品 -->
              <template v-if="activeStatIdx === 2">
                <div
                  v-for="(platform, i) in gamesBreakdown"
                  :key="platform.name"
                  class="rounded-2xl border p-4"
                  style="border-color: var(--border-glass); background: var(--surface-pill);"
                >
                  <div class="flex items-center gap-3 mb-3">
                    <span class="font-display font-black text-2xl leading-none opacity-20 tabular-nums">{{ String(i+1).padStart(2,'0') }}</span>
                    <div class="flex-1">
                      <p class="font-mono text-[10px] font-bold uppercase tracking-wider" :style="{ color: platform.color }">
                        {{ platform.name }}
                      </p>
                      <p class="font-mono text-[9px] uppercase tracking-wider" style="color: var(--text-tertiary);">{{ platform.desc }}</p>
                    </div>
                    <span class="font-display font-extrabold text-3xl leading-none tabular-nums" :style="{ color: platform.color }">
                      {{ platform.count }}
                    </span>
                  </div>
                  <div class="w-full h-2 rounded-full overflow-hidden" style="background: var(--border-glass);">
                    <div
                      class="h-full rounded-full transition-all duration-700"
                      :style="{ width: Math.max((platform.count / Math.max(totalGamesCount, 1)) * 100, 3) + '%', background: platform.color }"
                    ></div>
                  </div>
                </div>
              </template>

              <!-- 3: 深度拆解 -->
              <template v-if="activeStatIdx === 3">
                <p class="font-mono text-[9px] uppercase tracking-widest" style="color: var(--text-tertiary);">
                  {{ locale === 'en' ? 'Tap to view teardown report' : '点击查看产品拆解报告' }}
                </p>
                <div class="space-y-2.5">
                  <div
                    v-for="game in insightGames"
                    :key="game.id"
                    class="flex items-center gap-3 rounded-2xl border p-3 cursor-pointer"
                    style="border-color: var(--border-glass); background: var(--surface-pill);"
                    @click.stop="selectedGame = game; activeStatIdx = null"
                  >
                    <div
                      class="w-1.5 rounded-full self-stretch flex-shrink-0 min-h-[44px]"
                      :style="{ background: game.accentColor || 'var(--accent)' }"
                    ></div>
                    <div class="w-10 h-10 rounded-xl flex-shrink-0 border overflow-hidden" style="border-color: var(--border-glass);">
                      <img
                        v-if="game.coverUrl"
                        :src="game.coverUrl"
                        :alt="game.title"
                        class="w-full h-full object-cover"
                      />
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="font-display font-bold text-sm tracking-tight leading-tight truncate" style="color: var(--text-primary);">
                        {{ locale === 'en' ? game.titleEn : game.title }}
                      </p>
                      <p class="font-mono text-[9px] uppercase tracking-wider" style="color: var(--text-tertiary);">{{ game.platform }}</p>
                    </div>
                    <div class="flex flex-col items-end gap-1 flex-shrink-0">
                      <span class="glass-pill active font-mono text-[8px] font-bold px-2 py-0.5 rounded-full uppercase">
                        PM
                      </span>
                      <span class="font-mono text-[11px]" style="color: var(--text-tertiary);">→</span>
                    </div>
                  </div>
                </div>
              </template>

            </div>

            <!-- ── 底部装饰栏 ── -->
            <div class="flex-shrink-0 flex items-center justify-between px-5 py-3 border-t"
                 style="border-color: var(--border-glass); background: var(--surface-pill);">
              <span class="font-mono text-[8px] uppercase tracking-widest" style="color: var(--text-tertiary);">GAMING STATS · BREAKDOWN</span>
              <div class="flex items-center gap-2">
                <button
                  v-for="(s, i) in statsDisplay"
                  :key="i"
                  class="w-2.5 h-2.5 rounded-full border transition-all duration-150"
                  :class="activeStatIdx === i ? 'scale-125' : 'opacity-40 hover:opacity-70'"
                  :style="activeStatIdx === i ? { background: s.color, borderColor: s.color } : { borderColor: 'var(--border-glass)' }"
                  @click.stop="activeStatIdx = i"
                  :aria-label="locale === 'en' ? s.labelEn : s.label"
                ></button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ════════════════════════════════════════════
         游戏详情侧滑面板
    ════════════════════════════════════════════ -->
    <GameDetailPanel
      :is-open="!!selectedGame"
      :selected-game="selectedGame"
      @close="selectedGame = null"
    />

    <!-- ════════════════════════════════════════════
         全量库弹窗终端
    ════════════════════════════════════════════ -->
    <FullLibraryPortal
      :visible="showLibraryPortal"
      :steam-games="allSteamGames"
      :local-games="localGames"
      :steam-achievements="steamAchievements"
      :initial-genre="portalInitialGenre"
      @close="showLibraryPortal = false"
      @open-game="(g) => { selectedGame = g; showLibraryPortal = false }"
    />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import gsap from 'gsap'
import GameDetailPanel from '@/components/GameDetailPanel.vue'
import GameCard from '@/components/GameCard.vue'
import FullLibraryPortal from '@/components/FullLibraryPortal.vue'
import { pickRandomFallback } from '@/utils/cloudinaryFallbackPool'
import { useDeepOverlay } from '@/composables/useDeepOverlay'
import { fetchSteamSummary, fetchSteamOwned, fetchSteamAchievements } from '@/api/steamService'
import { fetchGamingProfiles } from '@/api/gamingService'
import {
  resolveSteamGenres,
  normalizeLocalGenres,
  getGenreColor,
  getGenreLabel,
  STEAM_UTILITY_APPIDS,
} from '@/utils/steamGenres'
const { locale } = useI18n()
const { enterDeepOverlay, leaveDeepOverlay } = useDeepOverlay()

// ════════════════════════════════════════════
//  类型定义
// ════════════════════════════════════════════
interface SteamGame {
  appid: number
  name: string
  playtime_2weeks: number
  playtime_forever: number
  rtime_last_played?: number
  has_community_visible_stats?: boolean
  cover: string
  icon: string | null
}

interface FeaturedSteamGame extends SteamGame {
  isRecent: boolean
  genres: string[]
}

interface OwnedStats {
  totalGames: number
  totalHours: number
  estimatedValue: number
}

interface LocalGame {
  id: string
  platform: string
  title: string
  titleEn: string
  nickname: string
  uid: string
  level: string
  levelEn: string
  playtime: string
  playtimeEn: string
  estimatedHours: number
  coverUrl: string
  accentColor: string
  stats: Record<string, string>
  tags: string[]
  reviewMarkdown: string
  reviewSummary: string
}

// ════════════════════════════════════════════
//  Steam 数据（并发拉取 summary + owned 全量库）
// ════════════════════════════════════════════
const steamGames      = ref<SteamGame[]>([])
const steamOwnedGames = ref<SteamGame[]>([])
const ownedStats      = ref<OwnedStats | null>(null)
const steamLoading    = ref(true)
const steamError      = ref('')

async function loadSteamData() {
  steamLoading.value = true
  steamError.value   = ''
  try {
    const [summaryRes, ownedRes] = await Promise.allSettled([
      fetchSteamSummary(),
      fetchSteamOwned(),
    ])

    if (summaryRes.status === 'fulfilled') {
      steamGames.value = summaryRes.value.recentGames ?? []
      if (summaryRes.value.ownedStats) ownedStats.value = summaryRes.value.ownedStats
    } else {
      throw summaryRes.reason
    }

    if (ownedRes.status === 'fulfilled') {
      steamOwnedGames.value = (ownedRes.value.games ?? []).map((g: any) => ({
        appid: g.appid,
        name: g.name,
        playtime_2weeks: g.playtime_2weeks ?? 0,
        playtime_forever: g.playtime_forever ?? 0,
        rtime_last_played: g.rtime_last_played ?? 0,
        cover: g.cover,
        icon: g.icon ?? null,
      }))
    }
  } catch (e: any) {
    const codeMap: Record<string, string> = {
      STEAM_NOT_CONFIGURED: locale.value === 'en' ? '[UNCONFIGURED] Steam service not configured' : '[未配置] Steam 服务未配置',
      STEAM_INVALID_CONFIG: locale.value === 'en' ? '[INVALID_ID] Must be 17-digit SteamID64' : '[INVALID_ID] 应为 17 位 SteamID64',
      STEAM_AUTH_ERROR:     locale.value === 'en' ? '[AUTH] Invalid key or private profile' : '[AUTH] Key 无效或资料私密',
      STEAM_UPSTREAM_ERROR: locale.value === 'en' ? '[NETWORK] Cannot reach Steam API' : '[NETWORK] 无法连接 Steam API',
    }
    steamError.value = (e?.code && codeMap[e.code]) ? codeMap[e.code] : (e?.message ?? (locale.value === 'en' ? 'Unknown error' : '未知错误'))
  } finally {
    steamLoading.value = false
  }
}

/** 传给 FullLibraryPortal 的完整 Steam 列表（全量优先，回退近期） */
const allSteamGames = computed<SteamGame[]>(() =>
  steamOwnedGames.value.length > 0 ? steamOwnedGames.value : steamGames.value
)

/** 云端链路展示的 6 款代表作：近期游玩优先 + 总时长 Top 补齐（排除壁纸引擎等非游戏工具） */
const featuredSteamGames = computed<FeaturedSteamGame[]>(() => {
  const result: FeaturedSteamGame[] = []
  const seen = new Set<number>()

  for (const g of steamGames.value) {
    if (seen.has(g.appid) || STEAM_UTILITY_APPIDS.has(g.appid)) continue
    seen.add(g.appid)
    result.push({
      ...g,
      isRecent: true,
      genres: resolveSteamGenres(g.appid, g.name),
    })
    if (result.length >= 6) return result
  }

  const topOwned = [...steamOwnedGames.value]
    .filter(g => !seen.has(g.appid) && !STEAM_UTILITY_APPIDS.has(g.appid) && g.playtime_forever > 0)
    .sort((a, b) => b.playtime_forever - a.playtime_forever)

  for (const g of topOwned) {
    seen.add(g.appid)
    result.push({
      ...g,
      isRecent: false,
      genres: resolveSteamGenres(g.appid, g.name),
    })
    if (result.length >= 6) break
  }

  return result
})

// ════════════════════════════════════════════
//  Steam 封面图 fallback（随机 Cloudinary 图库，83 张）
// ════════════════════════════════════════════
const steamCoverFailed = ref<Record<number, boolean>>({})
const steamFallbackImages = ref<Record<number, string>>({})

function getRandomGalleryImage(): string {
  return pickRandomFallback()
}

async function loadGalleryIndex() { /* 已迁移至 Cloudinary，无需本地加载 */ }

function onSteamCoverError(appid: number) {
  steamCoverFailed.value[appid] = true
  if (!steamFallbackImages.value[appid]) {
    steamFallbackImages.value[appid] = getRandomGalleryImage()
  }
}

// ════════════════════════════════════════════
//  Steam Spotlight 浮层（Telegram / App Store 向前放大动效）
// ════════════════════════════════════════════

const activeSteamGame = ref<FeaturedSteamGame | null>(null)
const spotlightFlipStyle = ref<Record<string, string>>({
  '--flip-x': '0px',
  '--flip-y': '18px',
  '--flip-scale': '0.88',
})

interface AchievementData {
  total: number
  unlocked: number
  pct: number
  loading?: boolean
}

/** 成就缓存：appid → 数据 */
const steamAchievements = ref<Record<number, AchievementData>>({})

async function fetchAchievements(appid: number) {
  const cached = steamAchievements.value[appid]
  if (cached) return

  steamAchievements.value[appid] = { total: 0, unlocked: 0, pct: 0, loading: true }
  try {
    const d = await fetchSteamAchievements(appid)
    steamAchievements.value[appid] = { total: d.total ?? 0, unlocked: d.unlocked ?? 0, pct: d.pct ?? 0 }
  } catch {
    steamAchievements.value[appid] = { total: 0, unlocked: 0, pct: 0 }
  }
}

function openSteamSpotlight(game: FeaturedSteamGame, ev?: Event) {
  const target = (ev?.currentTarget as HTMLElement | null)
  if (target && typeof window !== 'undefined') {
    const rect = target.getBoundingClientRect()
    const cardCx = rect.left + rect.width / 2
    const cardCy = rect.top + rect.height / 2
    const viewCx = window.innerWidth / 2
    const viewCy = window.innerHeight / 2
    const dx = Math.round(cardCx - viewCx)
    const dy = Math.round(cardCy - viewCy)
    const scale = Math.max(0.45, Math.min(0.88, rect.width / Math.min(512, window.innerWidth * 0.92)))
    spotlightFlipStyle.value = {
      '--flip-x': `${dx}px`,
      '--flip-y': `${dy}px`,
      '--flip-scale': scale.toFixed(3),
    }
  } else {
    spotlightFlipStyle.value = { '--flip-x': '0px', '--flip-y': '18px', '--flip-scale': '0.88' }
  }

  activeSteamGame.value = game
  fetchAchievements(game.appid)
}

function closeSteamSpotlight() {
  activeSteamGame.value = null
}

watch(activeSteamGame, (val, prev) => {
  if (val && !prev) enterDeepOverlay()
  else if (!val && prev) leaveDeepOverlay()
})

function onGlobalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && activeSteamGame.value) {
    closeSteamSpotlight()
  }
}

/** Unix 时间戳 → 本地日期字符串 */
function formatLastPlayed(ts: number): string {
  const d = new Date(ts * 1000)
  return d.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

/** 计算距今天数 */
function daysAgo(ts: number): string {
  const days = Math.max(0, Math.floor((Date.now() / 1000 - ts) / 86400))
  if (locale.value === 'en') {
    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 30) return `${days}d ago`
    if (days < 365) return `${Math.floor(days / 30)}mo ago`
    return `${Math.floor(days / 365)}y ago`
  }
  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 30) return `${days} 天前`
  if (days < 365) return `${Math.floor(days / 30)} 个月前`
  return `${Math.floor(days / 365)} 年前`
}

// ════════════════════════════════════════════
//  本地 JSON 游戏数据（已迁移至后端 /api/v1/gaming）
// ════════════════════════════════════════════
const localGames   = ref<LocalGame[]>([])
const gamesLoading = ref(true)

async function loadLocalGames() {
  try {
    localGames.value = await fetchGamingProfiles()
  } catch { /* 静默失败 */ } finally {
    gamesLoading.value = false
  }
}

// ════════════════════════════════════════════
//  双源聚合 — 100% 动态 computed 统计
// ════════════════════════════════════════════

/** 总时长：Steam 总时长(h) + 本地 JSON estimatedHours 总和 */
const totalHours = computed(() => {
  const steamH = ownedStats.value?.totalHours ?? 0
  const localH = localGames.value.reduce((s, g) => s + (g.estimatedHours ?? 0), 0)
  return Math.round(steamH + localH)
})

/** 品类明细：动态汇总 Steam 全量库 + 本地存档，仅保留真实游戏品类与实际计数 */
const genreBreakdown = computed(() => {
  const map = new Map<string, number>()

  for (const g of allSteamGames.value) {
    const genres = resolveSteamGenres(g.appid, g.name)
    for (const genre of genres) {
      map.set(genre, (map.get(genre) ?? 0) + 1)
    }
  }

  for (const g of localGames.value) {
    const genres = normalizeLocalGenres(g.tags)
    for (const genre of genres) {
      map.set(genre, (map.get(genre) ?? 0) + 1)
    }
  }

  return [...map.entries()]
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([id, count]) => ({
      id,
      label: getGenreLabel(id, 'zh'),
      labelEn: getGenreLabel(id, 'en'),
      count,
      color: getGenreColor(id),
    }))
})

/** 游玩品类数量（动态去重计数） */
const totalGenres = computed(() => genreBreakdown.value.length)

/** 代表作品：Steam 入库 + 本地 JSON 数量 */
const totalGamesCount = computed(() => {
  const steamOwned = ownedStats.value ? ownedStats.value.totalGames : allSteamGames.value.length
  return steamOwned + localGames.value.length
})

/** 产品洞察：reviewMarkdown 不为空的数量 */
const insightCount = computed(() =>
  localGames.value.filter(g => {
    const md = g.reviewMarkdown
    return md && typeof md === 'string' && md.trim().length > 0
  }).length
)

// ════════════════════════════════════════════
//  看板数据（统一 computed）
// ════════════════════════════════════════════
const statsDisplay = computed(() => [
  {
    label: '总时长',
    labelEn: 'Total Hours',
    desc: 'Steam + 手游累计',
    descEn: 'Steam + Mobile Combined',
    value: totalHours.value > 0 ? `${totalHours.value.toLocaleString()}h` : (localGames.value.length > 0 ? `${localGames.value.reduce((s, g) => s + (g.estimatedHours ?? 0), 0).toLocaleString()}h` : '—'),
    numericTarget: totalHours.value,
    suffix: 'h',
    color: '#FF6B6B',
    loading: gamesLoading.value && localGames.value.length === 0,
    source: ownedStats.value ? 'Mixed' : 'Local',
    trend: totalHours.value > 0 ? '↗' : undefined,
  },
  {
    label: '游玩品类',
    labelEn: 'Genres',
    desc: 'Steam + 本地动态同步',
    descEn: 'Synced Across Platforms',
    value: totalGenres.value > 0 ? `${totalGenres.value}` : '—',
    numericTarget: totalGenres.value,
    suffix: '',
    color: '#2979FF',
    loading: steamLoading.value && gamesLoading.value,
    source: allSteamGames.value.length > 0 ? 'Mixed' : 'Local',
  },
  {
    label: '代表作品',
    labelEn: 'Total Games',
    desc: 'Steam 入库 + 手游',
    descEn: 'Steam Owned + Mobile',
    value: totalGamesCount.value > 0 ? `${totalGamesCount.value}` : (localGames.value.length > 0 ? `${localGames.value.length}` : '—'),
    numericTarget: totalGamesCount.value,
    suffix: '',
    color: '#A78BFA',
    loading: gamesLoading.value && localGames.value.length === 0,
    source: ownedStats.value ? 'Mixed' : 'Local',
  },
  {
    label: '深度拆解',
    labelEn: 'PM Insights',
    desc: '完成产品拆解报告',
    descEn: 'Teardown Reports Done',
    value: `${insightCount.value}`,
    numericTarget: insightCount.value,
    suffix: '',
    color: '#F59E0B',
    loading: false,
    source: 'Local',
  },
])

// ════════════════════════════════════════════
//  GSAP CountUp 动画
// ════════════════════════════════════════════
const statNumEls = ref<Map<number, HTMLElement>>(new Map())

function setStatRef(idx: number, el: HTMLElement | null) {
  if (el) {
    statNumEls.value.set(idx, el)
  } else {
    statNumEls.value.delete(idx)
  }
}

function runCountUp() {
  nextTick(() => {
    statsDisplay.value.forEach((stat, i) => {
      const el = statNumEls.value.get(i)
      if (!el || stat.loading || stat.numericTarget === 0) return
      const obj = { val: 0 }
      gsap.to(obj, {
        val: stat.numericTarget,
        duration: 1.2,
        ease: 'power2.out',
        delay: i * 0.1,
        onUpdate() {
          if (el) el.textContent = Math.round(obj.val).toLocaleString() + stat.suffix
        }
      })
    })
  })
}

watch([steamLoading, gamesLoading], ([sL, gL]) => {
  if (!sL && !gL) {
    runCountUp()
  }
})

// ════════════════════════════════════════════
//  Stats 卡片三级明细交互
// ════════════════════════════════════════════
const activeStatIdx = ref<number | null>(null)

function toggleStat(idx: number) {
  activeStatIdx.value = activeStatIdx.value === idx ? null : idx
}

watch(activeStatIdx, (val) => {
  if (val !== null) enterDeepOverlay()
  else leaveDeepOverlay()
})

const PLATFORM_PALETTE = ['#FF6B6B', '#A78BFA', '#10B981', '#F59E0B', '#EC4899']

/** 总时长明细：按实际非空平台动态聚合（Steam + 各本地平台，无 0h 占位项） */
const hoursBreakdown = computed(() => {
  const buckets: Array<{ label: string; hours: number; color: string; desc: string }> = []
  const steamH = Math.round(ownedStats.value?.totalHours ?? 0)
  if (steamH > 0) {
    buckets.push({
      label: 'Steam',
      hours: steamH,
      color: '#2979FF',
      desc: locale.value === 'en' ? 'PC / Steam library' : 'PC Steam 实时同步',
    })
  }

  const localByPlatform = new Map<string, { hours: number; count: number }>()
  for (const g of localGames.value) {
    const plat = (g.platform || 'Other').trim()
    const prev = localByPlatform.get(plat) ?? { hours: 0, count: 0 }
    prev.hours += g.estimatedHours ?? 0
    prev.count += 1
    localByPlatform.set(plat, prev)
  }

  let colorIdx = 0
  for (const [plat, info] of [...localByPlatform.entries()].sort((a, b) => b[1].hours - a[1].hours)) {
    if (info.hours <= 0) continue
    buckets.push({
      label: plat,
      hours: Math.round(info.hours),
      color: PLATFORM_PALETTE[colorIdx % PLATFORM_PALETTE.length],
      desc: locale.value === 'en' ? `${info.count} tracked titles` : `${info.count} 款深度追踪作品`,
    })
    colorIdx++
  }

  const total = buckets.reduce((s, b) => s + b.hours, 0) || 1
  return buckets.map(b => ({
    ...b,
    pct: Math.round((b.hours / total) * 100),
  }))
})

/** 代表作品明细：按实际非空平台动态分组（无 0 计数占位项） */
const gamesBreakdown = computed(() => {
  const items: Array<{ name: string; count: number; color: string; desc: string }> = []
  const steamCount = ownedStats.value?.totalGames ?? allSteamGames.value.length
  if (steamCount > 0) {
    items.push({
      name: 'Steam',
      count: steamCount,
      color: '#2979FF',
      desc: locale.value === 'en' ? 'PC library synced via API' : 'Steam API 实时入库',
    })
  }

  const localByPlatform = new Map<string, number>()
  for (const g of localGames.value) {
    const plat = (g.platform || 'Other').trim()
    localByPlatform.set(plat, (localByPlatform.get(plat) ?? 0) + 1)
  }

  let colorIdx = 0
  for (const [plat, count] of [...localByPlatform.entries()].sort((a, b) => b[1] - a[1])) {
    if (count <= 0) continue
    items.push({
      name: plat,
      count,
      color: PLATFORM_PALETTE[colorIdx % PLATFORM_PALETTE.length],
      desc: locale.value === 'en' ? 'Local archive & PM teardown' : '本地档案与深度拆解',
    })
    colorIdx++
  }

  return items
})

/** 深度拆解明细：有 reviewMarkdown 的游戏列表 */
const insightGames = computed(() =>
  localGames.value.filter(g => g.reviewMarkdown && g.reviewMarkdown.trim().length > 0)
)

// ════════════════════════════════════════════
//  侧滑面板状态 & 全量库弹窗
// ════════════════════════════════════════════
const selectedGame       = ref<LocalGame | null>(null)
const showLibraryPortal  = ref(false)
const portalInitialGenre = ref<string>('all')

function openLibraryWithGenre(genreId: string) {
  portalInitialGenre.value = genreId
  showLibraryPortal.value = true
}

/** 一级入口按钮上显示的总游戏数 */
const allGamesCount = computed(() => {
  const steamOwned = ownedStats.value?.totalGames ?? allSteamGames.value.length
  return steamOwned + localGames.value.length
})


// ════════════════════════════════════════════
//  初始化：并发加载所有数据，任意失败不阻断其他
// ════════════════════════════════════════════
onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
  Promise.allSettled([
    loadGalleryIndex(),
    loadSteamData(),
    loadLocalGames(),
  ])
})

onUnmounted(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
  if (activeStatIdx.value !== null) leaveDeepOverlay()
  if (activeSteamGame.value !== null) leaveDeepOverlay()
})
</script>

<style scoped>
/* ── Steam Spotlight 向前放大 FLIP 动效（Telegram / App Store 质感） ── */
.steam-spotlight-enter-active,
.steam-spotlight-leave-active {
  transition: opacity 0.28s var(--ease-standard);
}
.steam-spotlight-enter-active :global(.spotlight-backdrop),
.steam-spotlight-leave-active :global(.spotlight-backdrop) {
  transition: opacity 0.28s ease;
}
.steam-spotlight-enter-active :global(.spotlight-card) {
  transition: transform 0.34s var(--ease-emphasized), opacity 0.24s ease;
}
.steam-spotlight-leave-active :global(.spotlight-card) {
  transition: transform 0.22s var(--ease-standard), opacity 0.18s ease;
}
.steam-spotlight-enter-from,
.steam-spotlight-leave-to {
  opacity: 0;
}
.steam-spotlight-enter-from :global(.spotlight-card),
.steam-spotlight-leave-to :global(.spotlight-card) {
  transform: translate3d(var(--flip-x, 0px), var(--flip-y, 18px), 0) scale(var(--flip-scale, 0.88));
  opacity: 0;
}

/* ── Brutalist SVG 图标规范 ── */
.brutalist-icon {
  display: inline-block;
  vertical-align: middle;
  filter: drop-shadow(2px 2px 0px #1A1A1A);
}

/* ── 一级入口按钮：流动斜纹装饰 ── */
.stripe-overlay {
  background: repeating-linear-gradient(
    -45deg,
    transparent,
    transparent 8px,
    rgba(26, 26, 26, 0.07) 8px,
    rgba(26, 26, 26, 0.07) 10px
  );
  background-size: 200% 100%;
  animation: stripe-flow 3s linear infinite;
}
@keyframes stripe-flow {
  from { background-position: 0% 0%; }
  to   { background-position: 200% 0%; }
}

/* 按钮获焦轮廓 */
.full-library-btn:focus-visible {
  outline: 3px solid #1A1A1A;
  outline-offset: 2px;
}

/* Fade in animation */
.fade-in-enter-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-in-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

/* ── Steam 卡片详情展开/折叠动画 ── */
.steam-expand-enter-active,
.steam-expand-leave-active {
  transition: max-height 0.32s cubic-bezier(0.4, 0, 0.2, 1),
              opacity    0.25s ease;
  overflow: hidden;
  max-height: 600px;
}

.steam-expand-enter-from,
.steam-expand-leave-to {
  max-height: 0;
  opacity: 0;
}


.fade-in-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* 手机端 Stat Drawer 右侧抽屉动画（仿米哈游侧滑面板） */
.stat-drawer-enter-active,
.stat-drawer-leave-active {
  transition: opacity 0.25s ease;
}
.stat-drawer-enter-active :global(.stat-drawer-backdrop),
.stat-drawer-leave-active :global(.stat-drawer-backdrop) {
  transition: opacity 0.25s ease;
}
.stat-drawer-enter-active :global(.stat-drawer-panel),
.stat-drawer-leave-active :global(.stat-drawer-panel) {
  transition: transform 0.30s cubic-bezier(0.32, 0.72, 0, 1);
}
.stat-drawer-enter-from { opacity: 0; }
.stat-drawer-leave-to   { opacity: 0; }
.stat-drawer-enter-from :global(.stat-drawer-backdrop) { opacity: 0; }
.stat-drawer-leave-to   :global(.stat-drawer-backdrop) { opacity: 0; }
.stat-drawer-enter-from :global(.stat-drawer-panel) { transform: translateX(100%); }
.stat-drawer-leave-to   :global(.stat-drawer-panel) { transform: translateX(100%); }

/* Stat detail panel slide-down */
.stat-detail-enter-active {
  transition: opacity 0.25s ease, transform 0.25s ease, max-height 0.35s ease;
  max-height: 600px;
  overflow: hidden;
}
.stat-detail-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease, max-height 0.25s ease;
  max-height: 600px;
  overflow: hidden;
}
.stat-detail-enter-from {
  opacity: 0;
  transform: translateY(-8px);
  max-height: 0;
}
.stat-detail-leave-to {
  opacity: 0;
  transform: translateY(-4px);
  max-height: 0;
}

</style>
