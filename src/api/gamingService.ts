// src/api/gamingService.ts
// 对接 haoyuan-api v1 游戏档案与拆解 Markdown 接口
import http, { unwrapData, type ApiEnvelope } from './http'

export interface GamingProfile {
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
  estimatedHours?: number
  coverUrl: string
  accentColor: string
  stats: Record<string, string>
  tags: string[]
  reviewMarkdown: string
  reviewSummary: string
}

/**
 * 获取游戏档案列表（GET /api/v1/gaming）
 */
export async function fetchGamingProfiles(): Promise<GamingProfile[]> {
  const { data } = await http.get<ApiEnvelope<GamingProfile[]>>('/api/v1/gaming')
  const rows = unwrapData(data)
  return Array.isArray(rows) ? rows : []
}

/**
 * 获取指定游戏的深度拆解 Markdown（GET /api/v1/gaming/:id/review）
 */
export async function fetchGamingReview(id: string): Promise<string> {
  const { data } = await http.get<string>(
    `/api/v1/gaming/${encodeURIComponent(id)}/review`,
    {
      headers: { Accept: 'text/markdown, text/plain' },
      transformResponse: [(raw) => raw],
    }
  )
  return typeof data === 'string' ? data : ''
}
