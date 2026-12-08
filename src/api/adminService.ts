// src/api/adminService.ts
// 对接 haoyuan-api v1 bcrypt+JWT 管理员鉴权与项目 CRUD 接口
import http, {
  clearAdminToken,
  getAdminToken,
  setAdminToken,
  unwrapData,
  type ApiEnvelope,
} from './http'
import { notifyProjectsChanged } from './projectService'
import type { ExternalLink, MediaItem, ProjectLocation } from '@/types/project'

export interface AdminLoginData {
  token: string
  username?: string
  expires_in: number
  provider?: string
}

export interface AdminMeData {
  authenticated: boolean
  username: string
  expires_at: string
}

export interface AdminProjectPayload {
  id?: string
  title_zh?: string
  title_en?: string
  subtitle_zh?: string
  subtitle_en?: string
  description_zh?: string
  description_en?: string
  tags?: string[]
  cover_url?: string
  content_type?: string
  media?: MediaItem[]
  external_links?: ExternalLink[]
  location?: ProjectLocation | null
  featured?: boolean
  sort_order?: number
  date?: string
  content_zh?: string
  content_en?: string
}

export interface AdminProjectRecord {
  id: string
  title_zh: string
  title_en: string
  subtitle_zh: string
  subtitle_en: string
  description_zh: string
  description_en: string
  tags: string[]
  cover_url: string
  content_type: string
  media: MediaItem[]
  external_links: ExternalLink[]
  location?: ProjectLocation
  featured: boolean
  sort_order: number
  date: string
  content_zh: string
  content_en: string
  updated_at: string
}

export function isAdminLoggedIn(): boolean {
  return Boolean(getAdminToken())
}

export function adminLogout(): void {
  clearAdminToken()
}

export async function adminLogin(password: string, username?: string): Promise<AdminLoginData> {
  const { data } = await http.post<ApiEnvelope<AdminLoginData>>('/api/v1/admin/login', {
    ...(username ? { username: username.trim() } : {}),
    password,
  })
  const payload = unwrapData(data)
  if (!payload?.token) {
    throw new Error('登录响应缺少 Token')
  }
  setAdminToken(payload.token)
  return payload
}

export async function login(username: string, password: string): Promise<AdminLoginData> {
  return adminLogin(password, username)
}

export async function loginWithGoogle(credential: string): Promise<AdminLoginData> {
  const { data } = await http.post<ApiEnvelope<AdminLoginData>>('/api/v1/admin/google-login', {
    credential,
  })
  const payload = unwrapData(data)
  if (!payload?.token) {
    throw new Error('登录响应缺少 Token')
  }
  setAdminToken(payload.token)
  return payload
}

export async function fetchMe(): Promise<AdminMeData> {
  const { data } = await http.get<ApiEnvelope<AdminMeData>>('/api/v1/admin/me')
  return unwrapData(data)
}

export async function createAdminProject(
  payload: AdminProjectPayload
): Promise<AdminProjectRecord> {
  const { data } = await http.post<ApiEnvelope<AdminProjectRecord>>(
    '/api/v1/admin/projects',
    payload
  )
  notifyProjectsChanged()
  return unwrapData(data)
}

export async function updateAdminProject(
  id: string,
  payload: AdminProjectPayload
): Promise<AdminProjectRecord> {
  const { data } = await http.put<ApiEnvelope<AdminProjectRecord>>(
    `/api/v1/admin/projects/${encodeURIComponent(id)}`,
    payload
  )
  notifyProjectsChanged()
  return unwrapData(data)
}

export async function deleteAdminProject(id: string): Promise<{ deleted: string }> {
  const { data } = await http.delete<ApiEnvelope<{ deleted: string }>>(
    `/api/v1/admin/projects/${encodeURIComponent(id)}`
  )
  notifyProjectsChanged()
  return unwrapData(data)
}
