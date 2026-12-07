// src/api/http.ts
// 统一 API 请求底座 — 指向 haoyuan-api (VITE_API_BASE_URL)
import axios, { type AxiosError } from 'axios'

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export const ADMIN_TOKEN_KEY = 'haoyuan_admin_jwt'
export const ADMIN_AUTH_EXPIRED_EVENT = 'haoyuan-admin-auth-expired'

/**
 * 拼接后端完整 URL（确保无重复斜杠）
 */
export function buildApiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE}${normalized}`
}

export function getAdminToken(): string | null {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAdminToken(token: string): void {
  try {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
  } catch {
    // sessionStorage unavailable (e.g. private mode quota)
  }
}

export function clearAdminToken(): void {
  try {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY)
  } catch {
    // ignore
  }
}

export interface ApiEnvelope<T> {
  data: T
  meta?: Record<string, any>
}

export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

const http = axios.create({
  baseURL: API_BASE,
  timeout: 15_000,
  headers: { Accept: 'application/json' },
})

// 自动注入 Admin JWT
http.interceptors.request.use((config) => {
  const token = getAdminToken()
  if (token) {
    config.headers = config.headers ?? {}
    if (!config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// 统一解包后端 { error: { code, message } } 并在 401 时清理失效 Token
http.interceptors.response.use(
  (res) => res,
  (err: AxiosError<any>) => {
    const status = err.response?.status ?? 0
    const body = err.response?.data

    if (status === 401) {
      clearAdminToken()
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(ADMIN_AUTH_EXPIRED_EVENT))
      }
    }

    const code =
      body?.error?.code ||
      body?.code ||
      (status ? `HTTP_${status}` : 'NETWORK_ERROR')

    const message =
      body?.error?.message ||
      (typeof body?.error === 'string' ? body.error : '') ||
      err.message ||
      `HTTP ${status}`

    console.error('[API Error]', status, code, err.config?.url)
    return Promise.reject(new ApiError(status, code, message))
  }
)

/**
 * 解包后端统一 { data, meta } 结构
 */
export function unwrapData<T>(payload: ApiEnvelope<T> | T): T {
  if (payload && typeof payload === 'object' && 'data' in (payload as any)) {
    return (payload as ApiEnvelope<T>).data
  }
  return payload as T
}

export default http
