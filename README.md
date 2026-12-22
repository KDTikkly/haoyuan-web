# Corealis · `haoyuan-web`

> Personal portfolio, interactive footprint globe, AI companion terminal, and visual developer CMS for **Haoyuan Lin**.

- **Production Site**: [https://www.haoyuanlin.uk](https://www.haoyuanlin.uk)
- **Backend Repository**: [KDTikkly/haoyuan-api](https://github.com/KDTikkly/haoyuan-api)
- **Design Specification**: [`design.md`](./design.md)

---

## 1. Architecture & Tech Stack

`haoyuan-web` is a **pure-static Single Page Application (SPA)** deployed on **Vercel** (zero Vercel Serverless Functions, zero backend secrets in the frontend). All dynamic content, Steam telemetry, AI streaming, and Developer CMS mutations are served by the decoupled Go backend [`haoyuan-api`](https://github.com/KDTikkly/haoyuan-api) on **Fly.io**.

```text
┌────────────────────────────────────────────────────────────────────┐
│  haoyuan-web (Vercel Pure-Static SPA · https://www.haoyuanlin.uk)  │
│  Vue 3 · Vite 6 · Tailwind CSS · vue-i18n · cobe (WebGL2) · GSAP   │
│  Design System: design.md (Warm Neutral Glassmorphism + M3 Motion) │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │ HTTPS / JSON + SSE (JWT Bearer)
┌─────────────────────────────────▼──────────────────────────────────┐
│  haoyuan-api (Fly.io · https://api.haoyuanlin.uk)                  │
│  Go 1.26 · Gin · modernc.org/sqlite (1GB Fly Volume /data)         │
│  Auth: Google Identity Services (idtoken) + bcrypt/HS256 JWT       │
│  Proxies: Gemini / DeepSeek SSE · Steam Web API (TTL + singleflight)│
└────────────────────────────────────────────────────────────────────┘
```

### Key Frontend Modules
- **Global Visual & Motion System** ([`design.md`](./design.md), [`src/assets/css/main.css`](./src/assets/css/main.css), [`src/styles/motion.css`](./src/styles/motion.css)): Light (`#FAF9F6`) & Dark (`#141413`) CSS variables, Terracotta (`#D97757`) accent, 3-tier frosted glass (`blur(16px/20px/24px)`), Google-style typography (`Google Sans` / `Plus Jakarta Sans` + `Noto Sans SC` + `JetBrains Mono` + `tabular-nums`), Material 3 easing curves, staggered `v-reveal`, and pointer-following `v-ambient-glow`.
- **Interactive Footprint Globe** ([`src/components/ProjectGlobe.vue`](./src/components/ProjectGlobe.vue)): Lightweight `cobe` v2 Fibonacci dot-matrix WebGL globe with frame-rate-independent West-to-East Earth rotation, dual-axis pointer drag with exponential inertia damping, and bidirectional city-pill coordinate sync.
- **Developer CMS & Google Admin Login** ([`src/components/admin/`](./src/components/admin/), [`src/composables/useDeveloperAuth.ts`](./src/composables/useDeveloperAuth.ts), [`src/composables/useGoogleAuth.ts`](./src/composables/useGoogleAuth.ts)): On-demand Google Identity Services (GIS) one-click sign-in + collapsible password fallback, `Dev Mode` navbar pill, live inline editing on `/projects` & `/experience`, and unified `/admin` console.
- **AI Companion & Steam Library**: SSE streaming `ChatWidget.vue`, `GamingView.vue` Steam telemetry & achievements, and global instant search bar with autofill isolation.

---

## 2. Environment Variables

> **Security Rule**: Never commit `.env`, `.env.local`, or `.vercel/` into Git. Frontend `VITE_*` variables are public at build time — never place secret API keys in Vercel.

### Frontend (`haoyuan-web` · Vercel)
| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Yes | Base URL of `haoyuan-api` (e.g. `https://api.haoyuanlin.uk` or `https://haoyuan-api.fly.dev`) |
| `VITE_GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Web Client ID for on-demand GIS Developer Login |

### Backend Reference (`haoyuan-api` · Fly.io Secrets)
Configured exclusively on Fly.io (`fly secrets set --app haoyuan-api ...`):
- **Google Admin Auth**: `GOOGLE_CLIENT_ID`, `ADMIN_GOOGLE_EMAILS` (comma-separated lowercase whitelist)
- **Password & JWT Auth**: `ADMIN_USERNAME` (default `haoyuan`), `ADMIN_PASSWORD_HASH` (bcrypt hash), `JWT_SECRET` (≥ 32 bytes)
- **CORS**: `ALLOWED_ORIGINS`, `ALLOWED_ORIGIN_REGEX`
- **External APIs**: `GEMINI_API_KEY`, `DEEPSEEK_API_KEY`, `STEAM_API_KEY`, `STEAM_ID`
- **Payments & Web3 Acquiring**: `WEB3_EVM_ADDRESS`, `WEB3_SOL_ADDRESS`, `WEB3_BTC_ADDRESS`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SITE_BASE_URL`
- **Runtime**: `DB_PATH` (default `/data/portfolio.db`), `PORT` (default `8080`)

---

## 3. Release Highlights

### v1.3.0 (2026-12-22)
- **Nordic Winter Glass Christmas Theme (`data-theme="christmas"`)**: Added an orthogonal seasonal skin supporting both Snow-Day Light (`#F5F8F7`) and Hearth & Pine Night Dark (`#0F1614`) palettes with berry crimson, spruce green, and champagne gold accents, FOUC-prevention head script, and visitor local override toggle (`src/composables/useTheme.ts`, `src/api/settingsService.ts`).
- **Global Admin Theme Control (`/admin`)**: Connected `AdminView.vue` to `haoyuan-api` (`GET /api/v1/settings/theme` / `PUT /api/v1/admin/settings/theme`) so admins can switch the live site skin globally and automatically clear stale visitor overrides.
- **Festive Easter Eggs & Atmospheric Layer**: Added full-viewport `ChristmasSnow.vue` canvas, scalloped warm-gold `NavbarFairyLights.vue` garland, minimalist Nordic Santa hat on the Hero avatar, `ProjectGlobe.vue` winter WebGL palette sync, and Christmas-atmosphere Drawing Board (`snow` brush tool, 12-color Nordic Holiday swatch palette, frost dot-grid with corner watermarks, and festive `PhysicsCharm.vue`), all respecting `prefers-reduced-motion`.
- **1280×800 Hero & Floating Controls Clearance Fix**: Sized `HeroSection.vue` below the fixed 100px navbar (`min-h-[calc(100svh-100px)]`), tightened headline/avatar vertical proportions, removed the duplicate fixed `SCROLL` indicator from `HomeView.vue`, styled `.draw-hint` as a frosted glass pill, and kept `pb-24` footer clearance on desktop so nothing overlaps the bottom-left draw button or Lyria FAB.

### v1.2.1 (2026-12-18)
- **Official Payment Brand Marks & Micro-Pricing (`PaymentCheckoutModal.vue` & `haoyuan-api`)**: Lowered acquiring catalog tiers to accessible micro-pricing (`$2.99` Pro AI / `$1.99` AI Canvas / `$0.99` Sponsor), replaced the broken cross-platform `` glyph and plain text pills with official-style inline SVG brand marks for **Apple Pay**, **Google Pay** (4-color `G`), **Visa**, and **Mastercard**.

### v1.2.0 (2026-12-18)
- **Real Multi-Chain Web3 & Apple Pay / Google Pay Acquiring System**: Built an end-to-end payment acquiring pipeline across `haoyuan-api` (`payment_orders` SQLite ledger with replay-safe unique indexes, live EVM JSON-RPC ERC-20 `Transfer` receipt verification across Ethereum/Arbitrum/Polygon/Base/BSC, Solana SPL USDT/USDC JSON-RPC verification, Bitcoin Mempool.space verification, and Stripe Checkout + HMAC-SHA256 webhook verification) and `haoyuan-web` (`src/api/paymentService.ts` with EIP-1193 wallet connect/transfer + unified `PaymentCheckoutModal.vue` replacing legacy `MOCK DEMO` modals in `Web3PaymentModal.vue`, `DrawingPayModal.vue`, and `SecurityPortal.vue`).
- **Complete `design.md` Glassmorphism Unification (`ChatWidget.vue` & `SecurityPortal.vue`)**: Eliminated the last Brutalist black-and-yellow surfaces by upgrading the opened `Lyria · AI` chat window, bottom-right circular FAB button, and `SecurityPortal.vue` access portal to `rounded-3xl` frosted glass (`var(--bg-glass-modal)`, `1px var(--border-glass)`, Terracotta `var(--accent)` `#D97757`).

### v1.1.8 (2026-12-18)
- **Unified Desktop-Centered / Mobile-Slide-Over Detail Interaction**: Upgraded `GameDetailPanel.vue` and `ProjectSlideOver.vue` to open as centered `rounded-3xl` Spotlight Glass Modals with scale-up transitions on desktop (`≥ 768px`, matching the Steam Spotlight Modal and centered page layout) while retaining right-side slide-over drawer behavior on mobile (`< 768px`).

### v1.1.7 (2026-12-18)
- **PhysicsCharm Bungee Rope & Global CSS Token Fix**: Defined missing `--bg-glass-modal`, `--surface-pill`, and `--text-tertiary` aliases in `src/assets/css/main.css` (Light + Dark) and restored clear `3px` `var(--text-secondary)` bungee rope stroke in `PhysicsCharm.vue` so the dangling `AI LAB` charm cord is crisply visible in both themes.

### v1.1.6 (2026-12-18)
- **Critical Vue Scoped Transition Fix (`GamingView.vue`)**: Removed erroneous `:global()` wrappers from `.stat-drawer-*` and `.steam-spotlight-*` transitions (which Vue SFC compiler hoisted into permanent `transform: translateX(100%)` / `opacity: 0` rules), restoring both the mobile Breakdown Drawer and the Telegram-style Steam Spotlight zoom-forward modal on all viewports, plus `ESC` key dismissal for both.
- **iPhone 17 Pro (`402×874`) Mobile Polish**: Adjusted mobile stat card typography (`text-2xl sm:text-4xl`) for symmetric padding on 5-digit numbers (`12,926h`), added mobile footer clearance (`pb-24 md:py-8` in `App.vue`) above floating corner controls, and removed the translucent border-triangle artifact below the frosted-glass Lyria bubble (`ChatWidget.vue`).

### v1.1.5 (2026-12-18)
- **Steam Spotlight Zoom-Forward Modal (`GamingView.vue`)**: Replaced inline accordion expansion on the 6 Cloud Synced Steam cards (which caused CSS Grid row neighbors to stretch with empty whitespace) with a Telegram / App Store style FLIP zoom-forward `glass-modal rounded-3xl` Spotlight Modal. Clicking any card smoothly zooms forward from its exact grid position with frosted backdrop blur, clickable genre pills, playtime share bar, live Steam achievement progress, and `ESC` / backdrop close while keeping the 6-card Bento grid completely undisturbed.

### v1.1.4 (2026-12-18)
- **Game Product & Operations 2-Page Resume (ZH + EN Bilingual PDFs)**: Added `resume-game-pm-zh.pdf` and a freshly translated, 2-page A4 English edition `resume-game-pm-en.pdf` to `/resume` (`ResumeView.vue`), automatically matching the active site language with one-click switching between ZH and EN editions.
- **Drawing Canvas & AI Lab Glassmorphism Unification**: Upgraded `MemphisGameBg.vue` (`OPEN DRAWING CANVAS` pill, `TOOL TERMINAL` panel, rounded tool buttons, circular color swatches, pill sliders, `GEMINI VISION` stream card, and bottom-left `AI ANALYZE` / close pills) and `PhysicsCharm.vue` (`AI LAB` hanging card & rope) to `design.md` frosted-glass tokens.
- **Bottom-Right Lyria Floating Bubble**: Upgraded `.bubble-speech` in `ChatWidget.vue` from sharp yellow/black borders to `rounded-2xl` frosted glass with Terracotta accent dot and soft shadow.

### v1.1.3 (2026-12-18)
- **Dynamic Steam Genre Sync & Full-Library Tagging (`src/utils/steamGenres.ts`)**: Added standardized AppID + title-pattern genre resolution for all Steam API games and stripped non-genre editorial tags (`Game Teardown`, `Long-term Operation`, `Narrative Design`) from genre statistics; synced genres across both `GamingView.vue` and `FullLibraryPortal.vue` with clickable genre pills that open the full library pre-filtered.
- **Cloud Synced 6-Card Showcase (`GamingView.vue`)**: Expanded the `云端链路` section from recent-only (2 games) to **6** cards (recent Steam games prioritized, filled by top-played owned Steam games excluding non-game utilities like Wallpaper Engine), complete with synced genre pills and `RECENT` / `TOP PLAYED` badges.
- **100% Dynamic 4-Column Breakdowns & `design.md` Sync**: Removed static zero-value `其他` buckets and placeholder `—` genre counts in `hoursBreakdown`, `genreBreakdown`, and `gamesBreakdown`, and upgraded desktop/mobile breakdown panels, Full Library CTA badges, and Steam card expand panels to rounded Glassmorphism tokens.

### v1.1.2 (2026-12-10)
- **Complete Rounding & Glassmorphism Unification (`design.md` Alignment)**: Eliminated all remaining legacy sharp-corner & hard `#1A1A1A` drop-shadow residues across 6 key views and overlays:
  - **Home Hero & Language Toggle**: Upgraded `HeroSection.vue` (status pill, stat cards, tech stack pills, Currently card, quick links, scroll indicator) and `LangToggle.vue` (`ZH / EN` rounded-full glass pill toggle).
  - **Home Pillars & Drag Interaction**: Replaced harsh black shadows and `border-radius: 0` on `HomeView.vue` pillar cards, icon badges, drag ghost (`.pillar-ghost`), drag placeholder (`.pillar-placeholder`), and Featured section controls.
  - **Full Game Library Modal (`FullLibraryPortal.vue`)**: Upgraded modal shell to `glass-modal rounded-3xl`, search input to `rounded-xl` (with autofill isolation), suggestion dropdown to `glass-surface rounded-2xl`, and tabs/sort/genre/pagination controls to `rounded-full` / `rounded-lg`.
  - **Gaming Local Archive & Detail Drawers**: Rounded `GamingView.vue` local archive header, `GameCard.vue` cards, `GameDetailPanel.vue` (`glass-modal rounded-l-3xl` + `glass-card rounded-2xl` stat/combat cards + `rounded-full` badges), and `ProjectSlideOver.vue` (`glass-modal rounded-l-3xl` + `rounded-2xl` media frames).

### v1.1.1 (2026-12-10)
- **2026 CV & Experiences Sync**: Updated personal positioning (`Product Manager / AI Product / User Growth`), added Xunlei | PikPak (`2026-04–2026-10`) and Tencent Bodian (`2026-01–2026-03`) to the top of experiences while retaining SZTU College of Engineering Physics RA (`2025-06–2025-12`) on the website, upgraded the 4-category tech stack on `/resume`, replaced legacy PDFs with `public/resumes/resume-2026.pdf`, and added high-contrast metric highlighting (`highlightMetrics.ts`).
- **Antigravity Education Spotlight Viewport**: Added a `design.md`-aligned frosted-glass 2-column Bento Academic Viewport at the top of `/experience` (CityU QS Top 100 + SZTU, with live Dev Mode edit controls and deduplicated `All` timeline).
- **i18n Polish**: Fixed Chinese/English header switching on `/resume` (`简历中心` / `Resume Hub`) and `/experience` subtitles.

### v1.1.0 (2026-12-08)
- **P0 Globe Physics Fix**: Migrated `ProjectGlobe.vue` to `cobe` v2 `requestAnimationFrame` + `globe.update`, fixing frame-rate-independent West-to-East Earth rotation, dual-axis pointer drag with `setPointerCapture`, exponential inertia damping (`Math.exp(-5.5 * dt)`), and instant decoupling from city focus animations.
- **P1 Search Autofill Isolation**: Hardened desktop & mobile search inputs (`type="search"`, `role="searchbox"`, `autocomplete="off"`, `data-lpignore="true"`, `data-1p-ignore`) and ensured `DeveloperLoginModal` unmounts completely via `v-if` when closed.
- **Google One-Click Admin Login**: Added on-demand Google Identity Services (`useGoogleAuth.ts`) + `POST /api/v1/admin/google-login` backend verification (`google.golang.org/api/idtoken` + exact-match `ADMIN_GOOGLE_EMAILS` whitelist), with collapsible password fallback.
- **Design System & Typography (`design.md`)**: Established [`design.md`](./design.md) as the single source of truth and unified typography to Google Sans / Plus Jakarta Sans + Noto Sans SC + JetBrains Mono with `tabular-nums`.
- **AI-Native Motion Polish**: Introduced Material 3 motion tokens (`src/styles/motion.css`), staggered `v-reveal`, Gemini/Antigravity pointer-following `v-ambient-glow`, spring modal/drawer/route transitions, and mandatory `prefers-reduced-motion` downgrade.

### v1.0.0 (2026-12-07)
- **Full Frontend/Backend Decoupling**: Removed legacy Vercel Serverless functions (`api/*.js`) and static JSON dumps; migrated all APIs and SQLite persistence to `haoyuan-api` on Fly.io.
- **Visual Language Upgrade**: Introduced warm neutral Light/Dark Glassmorphism (`#FAF9F6` / `#141413` + Terracotta `#D97757`) and replaced heavy Three.js Earth textures with `cobe` WebGL dot-matrix globe.
- **Visual Developer CMS**: Added bcrypt + JWT admin auth, `Dev Mode` status pill, live Project & Experience CRUD drawers, and `/admin` management console.

---

## 4. Local Development & Deployment

**Prerequisites**: Node.js ≥ 20, npm ≥ 10

```bash
# Install dependencies
npm ci

# Configure local env (copy template and point to local or staging API)
cp .env.example .env.local

# Start Vite dev server (http://localhost:5173)
npm run dev

# Production build & local preview
npm run build
npm run preview
```

### Production Deployment (Vercel)
- Pushing to `main` triggers automatic Vercel Production deployment via GitHub integration.
- Manual CLI deployment (after `vercel link`):
  ```bash
  vercel --prod
  ```
- SPA routing fallback is configured in [`vercel.json`](./vercel.json).

---

## 5. Contributors & Co-developers

- **Haoyuan Lin** ([@KDTikkly](https://github.com/KDTikkly)) — Creator, Product Architecture & Maintainer
- **AI Co-developers** — Architecture refactoring, full-stack implementation, design system specification, and verification assisted by **Gemini / Antigravity** and **Claude**.
