import { API_DOMAIN } from '@/config/env'

/**
 * 把后端返回的相对地址补全成可直接访问的完整地址
 *
 * 后端附件 / 头像很多是 `/storage/...` 这种站内相对路径，
 * App 里没有当前域名可拼，统一用 API_DOMAIN 补齐。
 */
export function mediaUrl(url: any): string {
  if (url == null) return ''
  const value = `${url}`.trim()
  if (value === '') return ''
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  if (value.startsWith('data:')) return value
  const base = API_DOMAIN.replace(/\/+$/, '')
  return `${base}${value.startsWith('/') ? value : `/${value}`}`
}
