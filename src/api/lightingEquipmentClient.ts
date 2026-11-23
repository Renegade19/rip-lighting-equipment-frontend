import axios from 'axios'
import { LightingEquipmentApi } from './generated/LightingEquipmentApi'
export const lightingEquipmentClient = new LightingEquipmentApi({ baseURL: '/api', timeout: 10000 })
export const lightingUserClient = axios.create({ baseURL: '/api/lighting-users', timeout: 10000 })
export const lightingTokenKey = 'lumicalc.lightingUser.jwt'
export function lightingAuthorization(token: string | null) {
  return { headers: token ? { Authorization: `Bearer ${token}` } : {} }
}
export function lightingError(error: unknown): string {
  if (axios.isAxiosError(error)) return error.response?.data?.description || (error.response?.status === 401 ? 'Войдите заново: сеанс истёк.' : 'Веб-сервис недоступен. Повторите запрос позже.')
  return error instanceof Error ? error.message : 'Не удалось выполнить действие.'
}
export function isLightingBackendUnavailable(error: unknown) {
  return axios.isAxiosError(error) && (!error.response || [500, 502, 503, 504].includes(error.response.status))
}
// URL из ответа MinIO преобразуется во второй маршрут proxy. Имя файла сохраняется.
export function lightingMediaUrl(url?: string | null): string {
  if (!url) return ''
  try {
    const parsed = new URL(url)
    if (['localhost', '127.0.0.1'].includes(parsed.hostname) && parsed.port === '9000') return `/s3${parsed.pathname}${parsed.search}`
  } catch { /* локальный путь mock */ }
  return url
}
