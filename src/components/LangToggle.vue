<template>
  <!--
    LangToggle.vue v2
    左右分段按钮：[ZH] [EN]，孟菲斯硬阴影，激活侧实心填充
  -->
  <div class="lang-seg" role="group" :aria-label="$t('lang.toggle_label')">
    <button
      class="seg-btn seg-left"
      :class="{ active: !isEn }"
      @click="setLocale('zh')"
    >ZH</button>
    <button
      class="seg-btn seg-right"
      :class="{ active: isEn }"
      @click="setLocale('en')"
    >EN</button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { locale } = useI18n({ useScope: 'global' })
const isEn = computed(() => locale.value === 'en')

function setLocale(lang: 'zh' | 'en') {
  if (locale.value === lang) return
  locale.value = lang
  localStorage.setItem('locale', lang)
}
</script>

<style scoped>
.lang-seg {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--border-glass);
  background: var(--bg-glass);
  backdrop-filter: blur(16px) saturate(160%);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  border-radius: 9999px;
  padding: 2px;
  gap: 2px;
  overflow: hidden;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  user-select: none;
  transition: border-color var(--dur-fast, 150ms) ease;
}

.lang-seg:hover {
  border-color: var(--border-glass-hover);
}

.seg-btn {
  padding: 3px 9px;
  border-radius: 9999px;
  background: transparent;
  color: var(--text-secondary);
  border: none;
  cursor: pointer;
  letter-spacing: 0.04em;
  transition: background-color var(--dur-fast, 150ms) ease, color var(--dur-fast, 150ms) ease;
  outline: none;
}

.seg-btn.active {
  background: var(--accent);
  color: #FAF9F6;
}

.seg-btn:not(.active):hover {
  background: var(--accent-soft);
  color: var(--accent);
}
</style>
