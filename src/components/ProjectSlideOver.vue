<template>
  <!-- Project detail slide-over / fullscreen modal -->
  <Teleport to="body">
    <Transition name="slideover">
      <div
        v-if="visible"
        class="fixed inset-0 z-[100] flex items-stretch justify-end md:items-center md:justify-center md:p-6"
        @click.self="close"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/50 backdrop-blur-md" @click="close" />

        <!-- Adaptive Panel: Desktop Centered Spotlight Modal / Mobile Right Slide-Over -->
        <aside
          class="project-panel glass-modal relative z-10 w-full h-full rounded-l-3xl border-l
                 flex flex-col overflow-hidden
                 md:max-w-3xl md:h-auto md:max-h-[88dvh] md:rounded-3xl md:border"
          style="border-color: var(--border-glass-hover);"
          @click.stop
        >
          <!-- Header -->
          <div class="flex items-center justify-between p-6 border-b flex-shrink-0" style="border-color: var(--border-glass);">
            <div class="flex flex-wrap gap-2">
              <span
                v-for="tag in project?.tags"
                :key="tag"
                class="glass-pill px-3 py-1 font-mono text-xs font-medium"
              >{{ tag }}</span>
            </div>
            <button
              class="glass-pill w-9 h-9 justify-center text-lg leading-none"
              @click="close"
              aria-label="Close"
            >×</button>
          </div>

          <!-- Scrollable content -->
          <div class="flex-1 overflow-y-auto p-6 space-y-6">
            <!-- Title -->
            <h2 class="font-display font-bold text-3xl leading-snug" style="color: var(--text-primary);">
              {{ project?.title }}
            </h2>
            <p class="font-mono text-sm" style="color: var(--text-muted);">{{ project?.subtitle }}</p>

            <!-- Cover -->
            <div v-if="coverSrc" class="rounded-2xl border overflow-hidden" style="border-color: var(--border-glass);">
              <img
                :src="coverSrc"
                :alt="project?.title"
                class="w-full object-cover"
                @error="onCoverError"
              />
            </div>

            <!-- Description -->
            <p class="text-base leading-relaxed" style="color: var(--text-secondary);">{{ project?.description }}</p>

            <!-- Markdown content -->
            <div
              v-if="markdownHtml"
              class="prose prose-sm max-w-none border-t pt-6"
              style="border-color: var(--border-glass);"
              v-html="markdownHtml"
            />
            <!-- Content load error -->
            <div
              v-else-if="contentError"
              class="rounded-2xl border border-dashed p-6 font-mono text-sm text-center"
              style="border-color: var(--border-glass); color: var(--text-muted);"
            >
              ⚠ 内容加载失败，请检查 Markdown 文件是否存在。
            </div>

            <!-- Media embeds -->
            <div v-if="project?.media?.length" class="space-y-4 border-t pt-6" style="border-color: var(--border-glass);">
              <h3 class="font-display font-bold text-lg" style="color: var(--text-primary);">媒体 / Media</h3>
              <template v-for="item in project.media" :key="item.url">
                <div v-if="item.type === 'bilibili'" class="aspect-video rounded-2xl border overflow-hidden" style="border-color: var(--border-glass);">
                  <iframe
                    :src="bilibiliEmbed(item.url)"
                    class="w-full h-full"
                    allowfullscreen
                    frameborder="0"
                  />
                </div>
                <div v-else-if="item.type === 'image'" class="rounded-2xl border overflow-hidden" style="border-color: var(--border-glass);">
                  <img :src="item.url" class="w-full object-cover" />
                </div>
              </template>
            </div>

            <!-- External links -->
            <div v-if="project?.external_links?.length" class="flex flex-wrap gap-3 border-t pt-6" style="border-color: var(--border-glass);">
              <a
                v-for="link in project.external_links"
                :key="link.url"
                :href="link.url"
                target="_blank"
                rel="noopener noreferrer"
                class="glass-pill px-4 py-2 font-mono text-xs font-semibold"
              >
                {{ link.label }} ↗
              </a>
            </div>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { marked } from 'marked'
import { coverRotateIndex, GALLERY_URLS } from '@/utils/cloudinaryFallbackPool'
import { fetchProjectContent } from '@/api/projectService'

const props = defineProps({
  project: { type: Object, default: null },
  visible: { type: Boolean, default: false }
})
const emit = defineEmits(['close'])

const { locale } = useI18n()

// ── 封面图（与 ProjectCard 同步轮换）─────────────────────────────
// 构建与 ProjectCard 完全相同的 rotatePool，确保 Card 与 SlideOver 显示同一张
const rotatePool = computed(() => {
  if (!props.project) return []
  const hash = Array.from(props.project.id).reduce((a, c) => a + c.charCodeAt(0), 0)
  const g1 = GALLERY_URLS[(hash) % GALLERY_URLS.length]
  const g2 = GALLERY_URLS[(hash + 7) % GALLERY_URLS.length]
  const g3 = GALLERY_URLS[(hash + 17) % GALLERY_URLS.length]
  const pool = []
  if (props.project.cover) pool.push(props.project.cover)
  pool.push(g1, g2, g3)
  return pool
})

const imgError = ref(false)
watch(() => props.project?.id, () => { imgError.value = false })

const coverSrc = computed(() => {
  if (!props.project) return null
  const pool = rotatePool.value
  if (!pool.length) return null
  const base = Array.from(props.project.id).reduce((a, c) => a + c.charCodeAt(0), 0)
  if (!imgError.value) {
    return pool[(base + coverRotateIndex.value) % pool.length]
  }
  // 图片失败时跳到下一张
  const failedIdx = (base + coverRotateIndex.value) % pool.length
  return pool[(failedIdx + 1) % pool.length]
})

function onCoverError() { imgError.value = true }

const markdownHtml = ref('')
const contentError = ref(false)

async function loadContent(proj) {
  if (!proj || !proj.id) {
    markdownHtml.value = ''
    contentError.value = false
    return
  }
  contentError.value = false
  try {
    const lang = locale.value ?? 'zh'
    const md = await fetchProjectContent(proj.id, lang)
    if (!md || md.trimStart().startsWith('<!')) {
      contentError.value = true
      markdownHtml.value = ''
      return
    }
    markdownHtml.value = await marked.parse(md)
  } catch {
    contentError.value = true
    markdownHtml.value = ''
  }
}

// 面板打开 / 项目切换 → 加载内容
watch(() => [props.visible, props.project], ([vis, proj]) => {
  if (!vis) { markdownHtml.value = ''; contentError.value = false; return }
  loadContent(proj)
}, { immediate: true })

// 语言切换 → 重新加载当前项目的对应语言内容
watch(locale, () => {
  if (props.visible && props.project) loadContent(props.project)
})

function close() { emit('close') }

function bilibiliEmbed(url) {
  // Convert bilibili watch URL to embed URL
  const match = url.match(/BV[\w]+/)
  return match ? `https://player.bilibili.com/player.html?bvid=${match[0]}&autoplay=0` : url
}
</script>

<style scoped>
.slideover-enter-active, .slideover-leave-active {
  transition: opacity 0.25s ease;
}
.slideover-enter-active .project-panel {
  transition: transform 0.32s var(--ease-emphasized), opacity 0.24s ease;
}
.slideover-leave-active .project-panel {
  transition: transform 0.22s var(--ease-standard), opacity 0.18s ease;
}
.slideover-enter-from,
.slideover-leave-to {
  opacity: 0;
}
.slideover-enter-from .project-panel,
.slideover-leave-to .project-panel {
  transform: translateX(100%);
}
@media (min-width: 768px) {
  .slideover-enter-from .project-panel,
  .slideover-leave-to .project-panel {
    transform: translateY(16px) scale(0.94);
    opacity: 0;
  }
}
</style>
