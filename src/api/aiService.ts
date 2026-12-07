/**
 * aiService.ts — 多模型 AI 视觉分析 & SSE 聊天服务层
 *
 * 统一指向 haoyuan-api:
 * - Vision: POST /api/v1/ai/vision（真实传递 model 字段）
 * - Chat SSE: buildApiUrl('/api/v1/ai/chat')
 */
import { ref } from 'vue'
import http, { buildApiUrl, unwrapData, type ApiEnvelope } from './http'

export type AiModel = 'gemini-vision' | 'deepseek-v4-pro'

// ── 模型元数据 ────────────────────────────────────────────────────────────────
export const MODEL_META: Record<AiModel, { label: string; tag: string; color: string }> = {
  'gemini-vision':   { label: 'Gemini Vision',   tag: '◈ GEMINI', color: '#FFD600' },
  'deepseek-v4-pro': { label: 'DeepSeek V4 Pro', tag: '◆ DSEEK',  color: '#2979FF' },
}

// ── 当前选中模型（全局响应式）────────────────────────────────────────────────
export const selectedVisionModel = ref<AiModel>('gemini-vision')

export interface VisionResult {
  text: string
  model: AiModel
  raw?: string
}

/**
 * 返回 SSE 聊天接口完整 URL
 */
export function getChatStreamUrl(): string {
  return buildApiUrl('/api/v1/ai/chat')
}

/**
 * 根据当前选中的模型调用后端 /api/v1/ai/vision 分析涂鸦图像
 */
export async function analyzeImage(imageBase64: string, modelOverride?: AiModel): Promise<VisionResult> {
  const model = modelOverride ?? selectedVisionModel.value
  const { data } = await http.post<ApiEnvelope<{ result: string; model?: AiModel }>>(
    '/api/v1/ai/vision',
    { image: imageBase64, model },
    { timeout: 30_000 }
  )
  const payload = unwrapData(data)
  if (payload?.result) {
    return {
      text: payload.result,
      model: payload.model ?? model,
    }
  }
  throw new Error(`${model} 分析失败`)
}

/**
 * 切换视觉识别模型
 */
export function switchVisionModel(model: AiModel) {
  selectedVisionModel.value = model
}
