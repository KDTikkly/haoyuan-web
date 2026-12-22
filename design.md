# Haoyuan Portfolio — Design System Specification (`design.md`)

> **Single Source of Truth**: This document defines the visual language, color tokens, typography scale, glassmorphism surfaces, motion tokens, and component patterns for `haoyuan-web`. All subsequent human and AI UI contributions **must** follow these rules.

---

## 1. Design Philosophy

`haoyuan-web` fuses two complementary sensibilities:

1. **Google AI Labs / Gemini / Antigravity Clarity** — generous breathing room, crisp geometric typography, high-signal information hierarchy, calm motion curves, and zero visual clutter.
2. **Warm Neutral Glassmorphism (`status.owo.nz`-inspired restraint)** — tactile warm paper light surfaces (`#FAF9F6`) and matte charcoal dark surfaces (`#141413`), translucent frosted layers with `1px` hairline borders, and a single restrained accent color (Terracotta `#D97757`) reserved for active states, primary CTAs, and live focus indicators.

**Core Principles:**
- **Restraint over decoration**: Never stack competing drop shadows, heavy black outlines, or neon gradients on glass surfaces.
- **Content first**: Typography and spacing do the heavy lifting; color signals state, never noise.
- **Native dual-theme parity**: Every surface, border, text token, and interactive canvas (e.g. COBE globe, Google Sign-In button) must adapt seamlessly between Light and Dark modes via CSS variables.

---

## 2. Color Tokens

All theme colors live in [`src/assets/css/main.css`](src/assets/css/main.css) as CSS custom properties and are bridged in [`tailwind.config.js`](tailwind.config.js). Never hardcode hex values in components when a token exists.

### Light Theme (`:root`)
| Token | Value | Usage |
| --- | --- | --- |
| `--bg-canvas` | `#FAF9F6` | Page background (warm off-white) |
| `--bg-glass` | `rgba(255, 255, 255, 0.72)` | Standard glass cards & pills |
| `--bg-glass-strong` | `rgba(255, 255, 255, 0.84)` | Sticky navbar, dropdowns, modals |
| `--border-glass` | `rgba(24, 24, 27, 0.08)` | `1px` default hairline border |
| `--border-glass-hover` | `rgba(217, 119, 87, 0.38)` | Hover / focus border highlight |
| `--text-primary` | `#18181B` | Primary headings & body copy |
| `--text-secondary` | `#52525B` | Secondary descriptions & labels |
| `--text-muted` | `#71717A` | Metadata, captions, placeholders |

### Dark Theme (`:root.dark`)
| Token | Value | Usage |
| --- | --- | --- |
| `--bg-canvas` | `#141413` | Page background (matte charcoal) |
| `--bg-glass` | `rgba(28, 28, 26, 0.68)` | Standard glass cards & pills |
| `--bg-glass-strong` | `rgba(28, 28, 26, 0.84)` | Sticky navbar, dropdowns, modals |
| `--border-glass` | `rgba(255, 255, 255, 0.10)` | `1px` crisp dark highlight border |
| `--border-glass-hover` | `rgba(217, 119, 87, 0.48)` | Hover / focus border highlight |
| `--text-primary` | `#F4F4F0` | Primary headings & body copy |
| `--text-secondary` | `#A8A29E` | Secondary descriptions & labels |
| `--text-muted` | `#78716C` | Metadata, captions, placeholders |

### Accent & Semantic Tokens (Shared)
| Token | Value | Usage |
| --- | --- | --- |
| `--accent` | `#D97757` | Terracotta — primary CTA, active filter, focus pin |
| `--accent-soft` | `rgba(217, 119, 87, 0.16)` | Soft accent fill for active pills & banners |
| `--status-green` | `#10B981` | Live status, online node indicator, success state |
| `--status-amber` | `#F59E0B` | Warning / degraded state |
| `--status-red` | `#EF4444` | Destructive action / error state |

### Seasonal Skin: Nordic Winter Glass (`data-theme="christmas"`)
Activated orthogonally alongside Light/Dark appearance (`:root[data-theme="christmas"]` and `:root.dark[data-theme="christmas"]`). Controlled globally via `haoyuan-api` (`GET /api/v1/settings/theme`, `PUT /api/v1/admin/settings/theme`) with local visitor override support.

| Token | Light (Snow-Day) | Dark (Hearth & Pine Night) | Usage |
| --- | --- | --- | --- |
| `--bg-canvas` | `#F5F8F7` | `#0F1614` | Page background with subtle atmospheric radial wash |
| `--bg-glass` | `rgba(255, 255, 255, 0.76)` | `rgba(22, 33, 29, 0.72)` | Standard glass cards & pills |
| `--bg-glass-strong` | `rgba(250, 252, 251, 0.88)` | `rgba(19, 29, 26, 0.86)` | Sticky navbar, dropdowns, modals |
| `--border-glass` | `rgba(24, 42, 36, 0.09)` | `rgba(229, 184, 91, 0.14)` | `1px` frost / champagne hairline |
| `--accent` | `#C83E3B` | `#E05A54` | Holly / Warm Berry primary accent |
| `--status-green` / `--festive-green` | `#1E6B52` | `#2FA37C` | Spruce / Pine needle green |
| `--festive-gold` | `#C69749` | `#E5B85B` | Champagne gold fairy lights, glow & accents |

> All seasonal ambient animations (snowfall canvas, navbar fairy-light twinkle, Santa hat hover nudge) **must** respect `@media (prefers-reduced-motion: reduce)` by halting continuous animation.

---

## 3. Typography Scale

### Font Stacks
Loaded with `preconnect` + `display=swap` in [`index.html`](index.html) and declared as CSS variables:

- **Primary Sans (`--font-sans`)**:
  `'Google Sans Flex', 'Google Sans', 'Plus Jakarta Sans', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif`
- **Display (`--font-display`)**:
  `'Google Sans Flex', 'Google Sans', 'Plus Jakarta Sans', 'Noto Sans SC', sans-serif`
- **Monospace (`--font-mono`)**:
  `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`

> **Forbidden fonts**: Do not introduce `Arial`, `Georgia`, `Times New Roman`, `Courier New`, `Space Grotesk`, `Inter`, comic/handwriting fonts, or unapproved serif stacks anywhere in components.

### Scale & Alignment Rules
| Role | Class / Token | Size | Weight | Line Height | Tracking |
| --- | --- | --- | --- | --- | --- |
| **Display** | `.type-display` | `clamp(2.25rem, 5vw, 3rem)` | `800` | `1.10` | `-0.02em` |
| **H1** | `h1` | `clamp(1.75rem, 3.5vw, 2.5rem)` | `700–800` | `1.15` | `-0.02em` |
| **H2** | `h2` | `clamp(1.375rem, 2.5vw, 1.875rem)` | `700` | `1.25` | `-0.02em` |
| **H3** | `h3` / `.type-card-title` | `1.125rem–1.25rem` | `700` | `1.30` | `-0.02em` |
| **Body** | `body` / `.type-body-zh` | `15px` | `400–500` | `1.60` | `0` (`0.01em` long CJK) |
| **Caption** | `.type-secondary` | `12px–13px` | `400–500` | `1.50` | `0` |
| **Mono-Stat** | `.font-mono.tabular-nums` | `11px–14px` | `500–600` | `1.45` | `0.02em`–`0.06em` |

**Numeric Alignment Mandate**:
All counters, years, dates, Steam playtime/achievement metrics, coordinates, and latency readouts **must** use `font-variant-numeric: tabular-nums` (applied automatically on `.tabular-nums`, `.font-mono`, and `<time>`).

---

## 4. Glassmorphism & Radius

### 3-Tier Frosted Glass System
| Tier | Utility / Surface | Backdrop Filter | Border |
| --- | --- | --- | --- |
| **Tier 1 — Cards & Pills** | `.glass-card`, `.glass-pill` | `blur(16px) saturate(160%)` | `1px solid var(--border-glass)` |
| **Tier 2 — Navbar & Overlays** | `.glass-surface` | `blur(20px) saturate(160%)` | `1px solid var(--border-glass)` |
| **Tier 3 — Modals & Drawers** | `.glass-modal` / drawer shells | `blur(24px) saturate(160%)` | `1px solid var(--border-glass)` |

### Radius Ladder
| Element Type | Tailwind Class | Value |
| --- | --- | --- |
| Hero containers, modals, major panels | `rounded-3xl` | `24px` |
| Content cards, slide-over drawers, dropdowns | `rounded-2xl` | `16px` |
| Inputs, secondary buttons, alert banners | `rounded-xl` | `12px` |
| Status pills, filter chips, tags, avatars | `rounded-full` | `9999px` |

---

## 5. Motion Tokens (Material 3 Aligned — Implemented in T8-3)

### Easing Curves
| Token | Value | Use Case |
| --- | --- | --- |
| `--ease-emphasized-decel` | `cubic-bezier(0.05, 0.7, 0.1, 1.0)` | Entrances, drawers opening, card reveals |
| `--ease-emphasized-accel` | `cubic-bezier(0.3, 0.0, 0.8, 0.15)` | Exits, modals dismissing |
| `--ease-standard` | `cubic-bezier(0.2, 0.0, 0.0, 1.0)` | Hover lift, theme transitions, tab switches |

### Duration Ladder
| Token | Value | Use Case |
| --- | --- | --- |
| `--dur-micro` | `120ms` | Button press, pill hover, icon nudge |
| `--dur-short` | `200ms` | Card elevation, border/color transitions |
| `--dur-medium` | `320ms` | Drawers, slide-overs, route transitions |
| `--dur-long` | `480ms` | Hero choreography, staggered section reveals |

### Reduced Motion Mandate
All non-essential transforms, parallax, ambient pulses, and staggered entrances **must** respect `@media (prefers-reduced-motion: reduce)` by downgrading to instant or opacity-only fades (`<= 120ms`).

---

## 6. Component Patterns & AI Collaboration Rules

1. **Modals & Auth Isolation**:
   - Auth modals containing `<input type="password">` **must** use `v-if` to completely unmount from the DOM when closed (never `v-show`, `display: none`, or `opacity: 0`).
   - Non-auth search inputs **must** declare `type="search"`, `role="searchbox"`, `autocomplete="off"`, `data-lpignore="true"`, and `data-1p-ignore`, and live outside any `<form>` element.
2. **Interactive Canvases (WebGL / COBE)**:
   - Animations must be frame-rate independent (`performance.now()` `deltaTime`) and release GPU contexts cleanly in `onUnmounted`.
3. **Cards & Drawers**:
   - Use `.glass-card` for content cards (`rounded-2xl`), `.glass-surface` for overlays/navbars, and `.glass-pill` for interactive filters/status chips (`rounded-full`).
   - Hover elevation is restrained: `translateY(-2px)` + `var(--border-glass-hover)` + `var(--shadow-glass-hover)`.
4. **AI Agent Governance**:
   - Before modifying or creating any Vue component, stylesheet, or layout, read `design.md` first.
   - Do not introduce new color palettes, third-party font families, or raw hex overrides that bypass the CSS variables defined above.
   - Always verify both Light and Dark themes and run `npm run build` before committing.
