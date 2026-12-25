// 考試日管家 —— 政府地點搜尋（ALS 地址搜尋 + 地政總署地點搜尋）
// 只用政府搜尋，唔用 OpenStreetMap 地圖（2026-12-25 何善恒 Brian 決定）。
// 同名地點必須出區同地址俾學生分，唔自動揀第一個；未確認唔計車程。

export interface GovPlace {
  nameZh: string
  nameEn: string
  districtZh: string
  districtEn: string
  addressZh: string
  addressEn: string
  lat: number | null
  lng: number | null
  source: 'als' | 'landsd'
}

const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const n = (v: unknown) => {
  const x = typeof v === 'string' ? Number(v) : typeof v === 'number' ? v : NaN
  return Number.isFinite(x) ? x : null
}

/** ALS lookup 回應 → GovPlace[]。壞資料逐項丟，唔拖冧成批。 */
export function parseAls(data: unknown): GovPlace[] {
  const list = (data as { SuggestedAddress?: unknown[] })?.SuggestedAddress
  if (!Array.isArray(list)) return []
  const out: GovPlace[] = []
  for (const item of list) {
    const addr = (item as { Address?: Record<string, unknown> })?.Address
    const prem = addr?.PremisesAddress as Record<string, unknown> | undefined
    if (!prem) continue
    type Nested = Record<string, Record<string, unknown> | string | undefined>
    const chi = (prem.ChiPremisesAddress ?? {}) as Nested
    const eng = (prem.EngPremisesAddress ?? {}) as Nested
    const sub = (o: Nested, k: string, f: string) => {
      const v = o[k]
      return v && typeof v === 'object' ? s(v[f]) : ''
    }
    const geo = (prem.GeospatialInformation ?? {}) as Record<string, unknown>
    const nameZh = s(chi.BuildingName) || sub(chi,'ChiEstate','EstateName') || sub(chi,'ChiStreet','LocationName')
    const nameEn = s(eng.BuildingName) || sub(eng,'EngEstate','EstateName') || sub(eng,'EngStreet','LocationName')
    if (!nameZh && !nameEn) continue
    const streetZh = [sub(chi,'ChiStreet','StreetName'), sub(chi,'ChiStreet','BuildingNoFrom')].filter(Boolean).join(' ')
    const streetEn = [sub(eng,'EngStreet','BuildingNoFrom'), sub(eng,'EngStreet','StreetName')].filter(Boolean).join(' ')
    out.push({
      nameZh: nameZh || nameEn,
      nameEn: nameEn || nameZh,
      districtZh: sub(chi,'ChiDistrict','DcDistrict'),
      districtEn: sub(eng,'EngDistrict','DcDistrict'),
      addressZh: [sub(chi,'ChiEstate','EstateName'), streetZh].filter(Boolean).join('，'),
      addressEn: [streetEn, sub(eng,'EngEstate','EstateName')].filter(Boolean).join(', '),
      lat: n(geo.Latitude),
      lng: n(geo.Longitude),
      source: 'als',
    })
  }
  return out
}

/** 地政總署 locationSearch 回應 → GovPlace[]（x/y 係 HK1980 格網，唔當經緯度用）。 */
export function parseLandsd(data: unknown): GovPlace[] {
  if (!Array.isArray(data)) return []
  const out: GovPlace[] = []
  for (const item of data as Record<string, unknown>[]) {
    const nameZh = s(item.nameZH)
    const nameEn = s(item.nameEN)
    if (!nameZh && !nameEn) continue
    out.push({
      nameZh: nameZh || nameEn,
      nameEn: nameEn || nameZh,
      districtZh: s(item.districtZH),
      districtEn: s(item.districtEN),
      addressZh: s(item.addressZH),
      addressEn: s(item.addressEN),
      lat: null,
      lng: null,
      source: 'landsd',
    })
  }
  return out
}

/** 合併去重：同名同區只留一個，有座標嗰個優先。 */
export function mergePlaces(a: GovPlace[], b: GovPlace[], limit = 8): GovPlace[] {
  const seen = new Map<string, GovPlace>()
  for (const p of [...a, ...b]) {
    const key = `${p.nameZh}|${p.districtZh}`
    const old = seen.get(key)
    if (!old || (old.lat === null && p.lat !== null)) seen.set(key, p)
  }
  return [...seen.values()].slice(0, limit)
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/**
 * 自己程式碼計車程估算（唔係實時，UI 必須寫明估算）。
 * 直線距離 × 繞路系數 ÷ 模式速度，向上取整，寧鬆勿緊。
 */
export function estimateMinutes(km: number, mode: 'mtr' | 'bus' | 'self'): number {
  if (!Number.isFinite(km) || km < 0) return 0
  // 小傻預審：直線距離最易低估，速度壓低、繞路加闊、再加固定鬆動，
  // 寧早到唔好遲到。巴士塞車最唔穩，壓到 12 km/h。
  const speed = mode === 'mtr' ? 28 : mode === 'bus' ? 12 : 4.5
  const detour = mode === 'self' ? 1.25 : 1.45
  const slack = mode === 'bus' ? 6 : mode === 'mtr' ? 4 : 0
  return Math.max(5, Math.ceil(((km * detour) / speed) * 60) + slack)
}

/** 建議出門（預早到 early 分鐘）同最遲出門（開考先到）。預鬆唔係保證。 */
export function departureTimes(examAtMs: number, totalWithEarly: number, early: number) {
  return {
    suggested: new Date(examAtMs - totalWithEarly * 60_000),
    latest: new Date(examAtMs - Math.max(0, totalWithEarly - early) * 60_000),
  }
}

/** 類別標籤：學生對得返嘅嘢，唔淨係門牌。 */
export function placeCategory(nameZh: string): string {
  if (/中學|小學|學校|書院|大學/.test(nameZh)) return '學校'
  if (/邨|苑|大廈|中心|廣場/.test(nameZh)) return '屋苑／大廈'
  if (/站/.test(nameZh)) return '車站'
  if (/街市|市場/.test(nameZh)) return '街市'
  return '地點'
}
