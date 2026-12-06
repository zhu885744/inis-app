import { http } from './request'

/**
 * 消息通知（notification/*，全部需登录）
 *
 * 通知没有 WebSocket 推送，页面靠列表 + 未读数刷新。
 * 可见范围 = 自己的通知 + 未隐藏的广播（uid=0）。
 */

export const NOTIFICATION_FIELDS = 'id,uid,from_uid,type,title,content,bind_id,bind_type,is_read,create_time,result'

export function listNotifications(page: number = 1, limit: number = 15): Promise<any> {
  return http.get<any>(
    '/notification/list',
    { page: page, limit: limit, order: 'create_time desc', field: NOTIFICATION_FIELDS },
    { auth: true }
  )
}

export function getUnreadCount(): Promise<any> {
  return http.get<any>('/notification/unread-count', {}, { auth: true, silent: true })
}

export function readNotification(id: number): Promise<any> {
  return http.put<any>('/notification/read', { id: id }, { auth: true, silent: true })
}

export function readAllNotifications(): Promise<any> {
  return http.put<any>('/notification/read-all', {}, { auth: true })
}

export function removeNotification(id: number): Promise<any> {
  return http.delete<any>('/notification/remove', { ids: `${id}` }, { auth: true })
}
