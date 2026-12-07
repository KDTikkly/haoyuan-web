// src/api/steamService.ts
// 对接 haoyuan-api v1 Steam 代理接口
import http, { unwrapData, type ApiEnvelope } from './http'

export interface SteamGameItem {
  appid: number
  name: string
  playtime_2weeks: number
  playtime_forever: number
  rtime_last_played: number
  has_community_visible_stats?: boolean
  cover: string
  icon?: string | null
}

export interface SteamOwnedStats {
  totalGames: number
  totalHours: number
  estimatedValue: number
}

export interface SteamSummaryData {
  steamId: string
  recentGames: SteamGameItem[]
  total: number
  ownedStats: SteamOwnedStats
}

export interface SteamOwnedData {
  games: SteamGameItem[]
  total: number
}

export interface SteamAchievementsData {
  appid: number
  total: number
  unlocked: number
  pct: number
  playerOk: boolean
}

export async function fetchSteamSummary(): Promise<SteamSummaryData> {
  const { data } = await http.get<ApiEnvelope<SteamSummaryData>>('/api/v1/steam/summary')
  return unwrapData(data)
}

export async function fetchSteamOwned(): Promise<SteamOwnedData> {
  const { data } = await http.get<ApiEnvelope<SteamOwnedData>>('/api/v1/steam/owned')
  return unwrapData(data)
}

export async function fetchSteamAchievements(appid: number): Promise<SteamAchievementsData> {
  const { data } = await http.get<ApiEnvelope<SteamAchievementsData>>('/api/v1/steam/achievements', {
    params: { appid },
  })
  return unwrapData(data)
}
