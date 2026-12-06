import { http } from './request'

/**
 * 评论（comment）
 *
 * `flat` 返回根评论 + 每条根评论下扁平的 `replies`（含所有层级后代）。
 * 展示时按 pid 重建一层缩进即可，不需要真正的树。
 */

export const COMMENT_FIELDS = 'id,pid,uid,content,images,bind_id,bind_type,audit,create_time,result'

export function getComments(bindId: number, bindType: string, page: number = 1, limit: number = 10): Promise<any> {
  return http.get<any>(
    '/comment/flat',
    {
      bind_id: bindId,
      bind_type: bindType,
      page: page,
      limit: limit,
      order: 'create_time desc',
      field: COMMENT_FIELDS
    },
    { silent: true }
  )
}

export function createComment(data: {
  bind_id: number
  bind_type: string
  pid?: number
  content: string
}): Promise<any> {
  return http.post<any>('/comment/create', { editor: 'text', ...data }, { auth: true })
}

export function removeComment(ids: number | number[]): Promise<any> {
  const value = Array.isArray(ids) ? ids.join(',') : `${ids}`
  return http.delete<any>('/comment/remove', { ids: value }, { auth: true })
}
