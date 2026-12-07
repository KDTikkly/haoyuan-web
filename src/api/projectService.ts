// src/api/projectService.ts
// 对接 haoyuan-api v1 项目接口（已移除 localStorage featured hack）
import http, { unwrapData, type ApiEnvelope } from './http'
import type { Project } from '@/types/project'
import { i18n } from '@/i18n'

export const FEATURED_CHANGED_EVENT = 'projects-data-changed'

/**
 * 通知页面重新从后端拉取最新项目列表（Admin 写入成功后调用）
 */
export function notifyProjectsChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(FEATURED_CHANGED_EVENT))
  }
}

function getLang(): string {
  return (i18n.global.locale as any).value ?? 'zh'
}

export interface FetchProjectsOptions {
  tag?: string
  featured?: boolean
  lang?: string
}

/**
 * 获取项目列表（GET /api/v1/projects?tag=&featured=&lang=）
 */
export async function fetchProjects(
  tagOrOpts?: string | FetchProjectsOptions
): Promise<Project[]> {
  const opts: FetchProjectsOptions =
    typeof tagOrOpts === 'string' ? { tag: tagOrOpts } : (tagOrOpts ?? {})

  const params: Record<string, string> = {
    lang: opts.lang ?? getLang(),
  }
  if (opts.tag && opts.tag !== 'All') {
    params.tag = opts.tag
  }
  if (typeof opts.featured === 'boolean') {
    params.featured = String(opts.featured)
  }

  const { data } = await http.get<ApiEnvelope<Project[]>>('/api/v1/projects', { params })
  const rows = unwrapData(data)
  return Array.isArray(rows) ? rows : []
}

/**
 * 获取单个项目详情（GET /api/v1/projects/:id?lang=）
 */
export async function fetchProjectById(id: string, lang?: string): Promise<Project> {
  const { data } = await http.get<ApiEnvelope<Project>>(
    `/api/v1/projects/${encodeURIComponent(id)}`,
    { params: { lang: lang ?? getLang() } }
  )
  return unwrapData(data)
}

/**
 * 获取项目 Markdown 内容（GET /api/v1/projects/:id/content?lang=）
 */
export async function fetchProjectContent(id: string, lang?: string): Promise<string> {
  const { data } = await http.get<string>(
    `/api/v1/projects/${encodeURIComponent(id)}/content`,
    {
      params: { lang: lang ?? getLang() },
      headers: { Accept: 'text/markdown, text/plain' },
      transformResponse: [(raw) => raw],
    }
  )
  return typeof data === 'string' ? data : ''
}
