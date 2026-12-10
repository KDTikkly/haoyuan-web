<template>
  <div class="max-w-6xl mx-auto px-6 py-16">

    <!-- ── Page Header ── -->
    <div v-reveal="0" class="mb-14 border-b pb-8" style="border-color: var(--border-glass);">
      <div class="glass-pill active px-3 py-1 font-mono text-xs font-semibold mb-5">
        <span class="w-1.5 h-1.5 rounded-full" style="background: var(--accent);"></span>
        {{ t('resume.badge') }}
      </div>
      <h1 class="type-display mb-3" style="color: var(--text-primary);">{{ t('resume.hub_title') }}</h1>
      <p class="font-mono text-sm tracking-widest uppercase" style="color: var(--text-muted);">
        {{ t('resume.hub_subtitle') }}
      </p>
    </div>

    <!-- ── Latest 2026 Single-Page CV Card ── -->
    <div class="mb-14">
      <div
        v-for="(resume, idx) in resumeList"
        :key="resume.id"
        v-reveal="(idx + 1) * 60"
        v-ambient-glow
        class="glass-card rounded-3xl p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-8"
      >
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-2.5 mb-4">
            <div
              class="w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0"
              style="background: var(--accent-soft); border-color: var(--border-glass);"
              v-html="resume.icon"
            ></div>
            <span class="glass-pill active px-3 py-1 font-mono text-[11px] font-semibold">
              {{ locale === 'en' ? 'Product Manager / AI Product / User Growth' : '产品经理 / AI 产品 / 用户增长' }}
            </span>
            <span class="glass-pill px-3 py-1 font-mono text-[11px] tabular-nums" style="color: var(--text-muted);">
              2026 · 1-Page PDF
            </span>
          </div>

          <h2 class="font-display font-bold text-2xl sm:text-3xl mb-2" style="color: var(--text-primary);">
            {{ locale === 'en' ? resume.titleEn : resume.title }}
          </h2>
          <p class="text-sm leading-relaxed mb-5" style="color: var(--text-secondary);">
            <template v-for="(seg, si) in tokenizeMetrics(locale === 'en' ? resume.descEn : resume.desc)" :key="si">
              <strong v-if="seg.highlight" class="font-semibold tabular-nums" style="color: var(--text-primary);">{{ seg.text }}</strong>
              <span v-else>{{ seg.text }}</span>
            </template>
          </p>

          <div class="flex flex-wrap gap-2">
            <span
              v-for="badge in (locale === 'en' ? resume.highlightsEn : resume.highlights)"
              :key="badge"
              class="glass-pill px-3 py-1 font-mono text-[11px] font-semibold tabular-nums"
            >
              {{ badge }}
            </span>
          </div>
        </div>

        <div class="shrink-0 flex flex-col gap-2.5 md:w-60">
          <button
            type="button"
            class="w-full px-6 py-3.5 rounded-xl font-display font-semibold text-sm transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
            style="background: var(--accent); color: #FAF9F6;"
            @click="downloadResume(resume)"
          >
            {{ locale === 'en'
              ? `↓ Download ${resume.shortEn} PDF`
              : `↓ 下载 ${resume.short} 简历 PDF` }}
          </button>
          <a
            :href="resume.file"
            target="_blank"
            rel="noopener noreferrer"
            class="glass-pill w-full justify-center px-5 py-2.5 font-mono text-xs font-semibold"
          >
            {{ locale === 'en' ? '↗ Preview in Browser' : '↗ 浏览器在线预览' }}
          </a>
        </div>
      </div>
    </div>

    <!-- ── Subtle Divider ── -->
    <div class="flex items-center gap-4 mb-14">
      <div class="flex-1 h-px" style="background: var(--border-glass);"></div>
      <div class="flex gap-2">
        <span class="w-2 h-2 rounded-full inline-block" style="background: var(--accent);"></span>
        <span class="w-2 h-2 rounded-full inline-block" style="background: var(--status-green);"></span>
      </div>
      <div class="flex-1 h-px" style="background: var(--border-glass);"></div>
    </div>

    <!-- ── Tech Stack & Core Competencies (4 Categories) ── -->
    <div v-reveal="180" v-ambient-glow class="glass-card rounded-3xl p-7 sm:p-8">
      <div class="glass-pill px-3 py-1 font-mono text-xs font-semibold mb-5">
        <span class="w-1.5 h-1.5 rounded-full" style="background: var(--status-green);"></span>
        {{ t('resume.skills_title') }}
      </div>
      <h2 class="font-display font-bold text-2xl mb-6" style="color: var(--text-primary);">
        {{ t('resume.hub_skills_title') }}
      </h2>
      <div class="grid sm:grid-cols-2 gap-8">
        <div v-for="skill in skillList" :key="skill.category">
          <div class="flex items-center gap-2 mb-3">
            <span class="w-2.5 h-2.5 rounded-full inline-block" :style="{ background: skill.color }"></span>
            <h3 class="font-mono font-bold text-xs uppercase tracking-widest" style="color: var(--text-primary);">
              {{ locale === 'en' ? skill.category : skill.categoryZh }}
            </h3>
          </div>
          <ul class="space-y-2">
            <li
              v-for="item in (locale === 'en' ? skill.itemsEn : skill.items)"
              :key="item"
              class="flex items-start gap-2 text-sm leading-relaxed"
              style="color: var(--text-secondary);"
            >
              <span class="flex-shrink-0 w-1.5 h-1.5 rounded-full mt-2" :style="{ background: skill.color }"></span>
              <span>
                <template v-for="(seg, si) in tokenizeMetrics(item)" :key="si">
                  <strong v-if="seg.highlight" class="font-semibold tabular-nums" style="color: var(--text-primary);">{{ seg.text }}</strong>
                  <span v-else>{{ seg.text }}</span>
                </template>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { tokenizeMetrics } from '@/utils/highlightMetrics'

const { locale, t } = useI18n({ useScope: 'global' })

function downloadResume(resume: { file: string; downloadName: string }) {
  const a = document.createElement('a')
  a.href = resume.file
  a.download = resume.downloadName
  a.click()
}

// ── Resume Card Data ──────────────────────────────────────────────────────
const ICON_CV = `<svg width="24" height="24" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="4" y="6" width="14" height="17" rx="2" stroke="var(--accent)" stroke-width="2"/>
  <rect x="8" y="2" width="14" height="17" rx="2" fill="var(--bg-canvas)" stroke="var(--accent)" stroke-width="2"/>
  <line x1="11" y1="8"  x2="19" y2="8"  stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="11" y1="12" x2="19" y2="12" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="11" y1="16" x2="16" y2="16" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round"/>
</svg>`

const resumeList = [
  {
    id: 'cv-2026',
    icon: ICON_CV,
    title: '林昊塬 · 2026 最新单页简历',
    titleEn: 'Haoyuan Lin · 2026 One-Page Resume',
    short: '2026 单页',
    shortEn: '2026 CV',
    desc: '完整涵盖迅雷｜PikPak 海外产品实习（营收增长 300%、Multi-Agent 自动化 BD/客服系统、10 种共同语言本地化）、腾讯波点校园推广大使（1,233 名首登用户）、启悦光电（MAPE < 12%、8.5% 降本）、中国银行（5,000+ 档案）、港城大硕士（QS 前 100）与 Google Advanced Data Analytics 等 24 项证书。',
    descEn: 'Comprehensive 1-page CV covering Xunlei | PikPak Overseas Product Internship (300% revenue growth, Multi-Agent BD & AI Support systems, 10 shared languages QA), Tencent Bodian Campus Ambassador (1,233 first-login users), Qiyue Optoelectronics (MAPE < 12%, 8.5% cost reduction), Bank of China (5,000+ credit files), CityU MSc (QS Top 100), and 24 certificates.',
    highlights: ['营收 +300%', '1,233 名首登用户', '10 种共同语言', 'MAPE < 12%', '24 项证书'],
    highlightsEn: ['Revenue +300%', '1,233 First-Logins', '10 Shared Languages', 'MAPE < 12%', '24 Certificates'],
    file: '/resumes/resume-2026.pdf',
    downloadName: 'Haoyuan_Lin_Resume_2026.pdf',
  },
]

// ── 4-Category Tech Stack & Core Competencies (2026 CV) ───────────────────
const skillList = [
  {
    category: 'AI & Multi-Agent Workflows',
    categoryZh: 'AI 与多 Agent 工作流',
    color: '#D97757',
    items: [
      '多模型协作工作流（Claude & Codex 检索研究贡献整理文档 → Gemini 设计排版与填写 → Codex 独立审查与打分）',
      '自动化商务拓展（BD）系统与自动化接入 AI 客户支持系统架构设计',
      'Cursor / Antigravity 分支接力开发',
    ],
    itemsEn: [
      'Multi-model collaboration workflow (Claude & Codex research & drafting → Gemini design & layout → Codex independent review & scoring)',
      'Automated Business Development (BD) & AI-integrated customer support system architecture',
      'Cursor / Antigravity branch-relay engineering workflows',
    ],
  },
  {
    category: 'Engineering & Full-Stack Deployment',
    categoryZh: '程序开发与全栈部署',
    color: '#2979FF',
    items: [
      'React、Vue 3、TypeScript、Go、Vite、Tailwind CSS',
      'SQLite WAL、前后端解耦架构与 RESTful API 设计',
      '独立部署与运维个人网站 haoyuanlin.uk（Vercel / Fly.io）',
    ],
    itemsEn: [
      'React, Vue 3, TypeScript, Go, Vite, Tailwind CSS',
      'SQLite WAL, decoupled frontend/backend architecture & RESTful APIs',
      'Independent production deployment of haoyuanlin.uk (Vercel / Fly.io)',
    ],
  },
  {
    category: 'Data Analytics & Quant Modeling',
    categoryZh: '数据分析与量化建模',
    color: '#10B981',
    items: [
      'Python（Pandas / NumPy）、SQL、LSTM / RNN / NLP（SO-PMI）、RFM 用户分层',
      'Power BI、Tableau、LaTeX',
      'Google Advanced Data Analytics 等 24 项证书',
    ],
    itemsEn: [
      'Python (Pandas / NumPy), SQL, LSTM / RNN / NLP (SO-PMI), RFM segmentation',
      'Power BI, Tableau, LaTeX',
      '24 certificates including Google Advanced Data Analytics',
    ],
  },
  {
    category: 'Product Growth & Languages',
    categoryZh: '产品增长与语言能力',
    color: '#F59E0B',
    items: [
      '海外投放（X / Meta）、多语种本地化走查、Figma / PR',
      '英语（雅思 6.5，全英办公/研报）、粤语（母语）',
      '日语（日常）与德语（A1）基础',
    ],
    itemsEn: [
      'Overseas paid acquisition (X / Meta), multilingual localization QA, Figma / PR',
      'English (IELTS 6.5, full-English working & reporting), Cantonese (Native)',
      'Conversational Japanese & basic German (A1)',
    ],
  },
]
</script>
