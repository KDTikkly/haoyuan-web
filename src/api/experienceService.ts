// src/api/experienceService.ts
// 对接 haoyuan-api v1 个人经历只读与管理员 CRUD 接口
import http, { unwrapData, type ApiEnvelope } from './http'
import { i18n } from '@/i18n'

export type ExperienceCategory = 'work' | 'education' | 'research' | 'award'

export const EXPERIENCES_CHANGED_EVENT = 'experiences-data-changed'

export function notifyExperiencesChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EXPERIENCES_CHANGED_EVENT))
  }
}

export interface ExperienceItem {
  id: string
  category: ExperienceCategory
  org: string
  org_zh: string
  org_en: string
  role: string
  role_zh: string
  role_en: string
  location: string
  location_zh: string
  location_en: string
  lat?: number
  lng?: number
  start_date: string
  end_date: string
  summary: string
  summary_zh: string
  summary_en: string
  highlights: string[]
  highlights_zh: string[]
  highlights_en: string[]
  tags: string[]
  sort_order: number
  updated_at: string
}

export interface ExperiencePayload {
  id?: string
  category?: ExperienceCategory
  org_zh?: string
  org_en?: string
  role_zh?: string
  role_en?: string
  location_zh?: string
  location_en?: string
  lat?: number | null
  lng?: number | null
  start_date?: string
  end_date?: string
  summary_zh?: string
  summary_en?: string
  highlights_zh?: string[]
  highlights_en?: string[]
  tags?: string[]
  sort_order?: number
}

function getLang(): string {
  return (i18n.global.locale as any).value ?? 'zh'
}

export async function fetchExperiences(
  category?: string,
  lang?: string
): Promise<ExperienceItem[]> {
  const params: Record<string, string> = {
    lang: lang ?? getLang(),
  }
  if (category && category !== 'all') {
    params.category = category
  }
  const { data } = await http.get<ApiEnvelope<ExperienceItem[]>>('/api/v1/experiences', { params })
  const rows = unwrapData(data)
  return Array.isArray(rows) ? rows : []
}

export async function createExperience(payload: ExperiencePayload): Promise<ExperienceItem> {
  const { data } = await http.post<ApiEnvelope<ExperienceItem>>(
    '/api/v1/admin/experiences',
    payload
  )
  notifyExperiencesChanged()
  return unwrapData(data)
}

export async function updateExperience(
  id: string,
  payload: ExperiencePayload
): Promise<ExperienceItem> {
  const { data } = await http.put<ApiEnvelope<ExperienceItem>>(
    `/api/v1/admin/experiences/${encodeURIComponent(id)}`,
    payload
  )
  notifyExperiencesChanged()
  return unwrapData(data)
}

export async function deleteExperience(id: string): Promise<{ deleted: string }> {
  const { data } = await http.delete<ApiEnvelope<{ deleted: string }>>(
    `/api/v1/admin/experiences/${encodeURIComponent(id)}`
  )
  notifyExperiencesChanged()
  return unwrapData(data)
}
