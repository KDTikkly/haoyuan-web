// src/api/geoService.ts
// 对接 haoyuan-api v1 地域搜索引擎推荐接口
import http, { unwrapData, type ApiEnvelope } from './http'

export interface GeoResult {
  engine: 'edge' | 'google'
  country: string
}

export async function fetchGeo(): Promise<GeoResult> {
  const { data } = await http.get<ApiEnvelope<GeoResult>>('/api/v1/geo')
  const payload = unwrapData(data)
  return {
    engine: payload?.engine === 'edge' ? 'edge' : 'google',
    country: payload?.country || 'unknown',
  }
}
