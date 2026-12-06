import { http } from './request'
import type { PageResult } from './article'

/** 动态列表字段 */
export const MOMENT_LIST_FIELDS = 'id,content,images,location,top,create_time,result'

/** 动态列表 */
export function getMoments(query: {
  page?: number
  limit?: number
  where?: any
  order?: string
  field?: string
}): Promise<PageResult> {
  const data: any = {
    page: query.page ?? 1,
    limit: query.limit ?? 10,
    order: query.order ?? 'create_time desc',
    field: query.field ?? MOMENT_LIST_FIELDS
  }
  if (query.where != null) data.where = JSON.stringify(query.where)
  return http.get<PageResult>('/moments/list', data, { silent: true })
}

/** 某人的动态列表（作者主页） */
export function getMyMoments(uid: number, page: number = 1, limit: number = 10): Promise<PageResult> {
  return http.get<PageResult>(
    '/moments/list',
    {
      page: page,
      limit: limit,
      where: JSON.stringify({ uid: uid }),
      order: 'create_time desc',
      field: MOMENT_LIST_FIELDS
    },
    { silent: true }
  )
}

/** 动态详情 */
export function getMoment(id: number): Promise<any> {
  return http.get<any>('/moments/one', { id: id })
}

/**
 * 发布动态
 *
 * 后端 allowFields：content / images / location / json / text / publish_time / status / scope，
 * `tags` 由后端从正文的 #话题# 解析，不要提交。
 * images 是逗号分隔的完整地址。
 */
export function createMoment(data: {
  content: string
  images?: string
  location?: string
  status?: number
}): Promise<any> {
  return http.post<any>('/moments/create', data, { auth: true, loading: '发布中' })
}

/** 更新自己发布的动态 */
export function updateMoment(id: number, data: any): Promise<any> {
  return http.put<any>('/moments/update', { id: id, ...data }, { auth: true, loading: '保存中' })
}

/** 删除自己的动态（进回收站） */
export function removeMoment(id: number): Promise<any> {
  return http.delete<any>('/moments/remove', { id: id }, { auth: true })
}
