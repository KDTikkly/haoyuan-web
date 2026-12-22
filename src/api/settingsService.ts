// src/api/settingsService.ts
// 对接 haoyuan-api 全局站点主题设置接口
import http, { unwrapData, type ApiEnvelope } from './http'

export type SiteSkin = 'default' | 'christmas'

export interface SiteThemeSettings {
  theme: SiteSkin
  available_themes: SiteSkin[]
  updated_at?: string
}

export function isValidSiteSkin(val: unknown): val is SiteSkin {
  return val === 'default' || val === 'christmas'
}

/**
 * 读取全局默认主题皮肤（防御性校验，避免纯静态 SPA fallback 返回 HTML）
 */
export async function fetchGlobalSiteTheme(): Promise<SiteThemeSettings | null> {
  const { data } = await http.get<ApiEnvelope<SiteThemeSettings>>('/api/v1/settings/theme', {
    params: { _t: Date.now() },
  })
  const payload = unwrapData(data)
  if (!payload || typeof payload !== 'object' || !isValidSiteSkin(payload.theme)) {
    return null
  }
  return {
    theme: payload.theme,
    available_themes: Array.isArray(payload.available_themes)
      ? payload.available_themes.filter(isValidSiteSkin)
      : ['default', 'christmas'],
    updated_at: typeof payload.updated_at === 'string' ? payload.updated_at : undefined,
  }
}

/**
 * 管理员更新全局默认主题皮肤（需要 Admin JWT）
 */
export async function updateGlobalSiteTheme(theme: SiteSkin): Promise<SiteThemeSettings> {
  const { data } = await http.put<ApiEnvelope<SiteThemeSettings>>(
    '/api/v1/admin/settings/theme',
    { theme }
  )
  const payload = unwrapData(data)
  if (!payload || typeof payload !== 'object' || !isValidSiteSkin(payload.theme)) {
    throw new Error('Invalid theme settings response from server')
  }
  return {
    theme: payload.theme,
    available_themes: Array.isArray(payload.available_themes)
      ? payload.available_themes.filter(isValidSiteSkin)
      : ['default', 'christmas'],
    updated_at: typeof payload.updated_at === 'string' ? payload.updated_at : undefined,
  }
}
