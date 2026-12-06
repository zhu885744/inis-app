import { http } from './request'

/**
 * 搜索（search/*）
 *
 * 单类型接口返回 { data, count, page }，count 是命中总数。
 * 命中词会被后端包成 <mark>，展示前统一 stripHtml，避免把标签原样显示出来。
 */

export function searchArticles(keyword: string, page: number = 1, limit: number = 10): Promise<any> {
  return http.get<any>('/search/article', { keyword: keyword, page: page, limit: limit }, { silent: true })
}

export function searchMoments(keyword: string, page: number = 1, limit: number = 10): Promise<any> {
  return http.get<any>('/search/moments', { keyword: keyword, page: page, limit: limit }, { silent: true })
}

export function searchUsers(keyword: string, page: number = 1, limit: number = 10): Promise<any> {
  return http.get<any>('/search/users', { keyword: keyword, page: page, limit: limit }, { silent: true })
}
