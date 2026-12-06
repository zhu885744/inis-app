import { http } from './request'

/**
 * 聚合流（feed/all）
 *
 * follow 需要登录；recommend / hot 匿名可用。
 * 只有动态，没有文章；后端会静默钳制 page / limit。
 */
export function getFeed(type: string = 'follow', page: number = 1, limit: number = 10): Promise<any> {
  return http.get<any>(
    '/feed/all',
    { type: type, page: page, limit: limit },
    { auth: type === 'follow', silent: true }
  )
}
