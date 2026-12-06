import { http } from './request'

/**
 * 互动：点赞 / 收藏 / 关注
 *
 * 点赞与收藏都是「存在即成立」：like/collect 新增记录，unlike/uncollect 删除记录。
 * `is-*` 系列在权限规则里要求登录，未登录调用会 401，因此页面要先用 isLogin 判断，
 * 别在未登录时直接请求。
 */

/* ---------- 点赞（user-likes） ---------- */

export function isLiked(targetType: string, targetId: number): Promise<any> {
  return http.get<any>(
    '/user-likes/is-liked',
    { target_type: targetType, target_id: targetId },
    { auth: true, silent: true }
  )
}

/** 点赞数（无需登录），返回 { counts: { '12': 3 } } */
export function getLikeCounts(targetType: string, targetIds: number[]): Promise<any> {
  const ids = targetIds.filter((id) => Number(id) > 0).join(',')
  return http.get<any>('/user-likes/counts', { target_type: targetType, target_ids: ids }, { silent: true })
}

export function like(targetType: string, targetId: number): Promise<any> {
  return http.post<any>('/user-likes/like', { target_type: targetType, target_id: targetId }, { auth: true })
}

export function unlike(targetType: string, targetId: number): Promise<any> {
  return http.put<any>('/user-likes/unlike', { target_type: targetType, target_id: targetId }, { auth: true })
}

/* ---------- 收藏（user-collects） ---------- */

export function isCollected(targetType: string, targetId: number): Promise<any> {
  return http.get<any>(
    '/user-collects/is-collected',
    { target_type: targetType, target_id: targetId },
    { auth: true, silent: true }
  )
}

export function collect(targetType: string, targetId: number): Promise<any> {
  return http.post<any>('/user-collects/collect', { target_type: targetType, target_id: targetId }, { auth: true })
}

export function uncollect(targetType: string, targetId: number): Promise<any> {
  return http.put<any>(
    '/user-collects/uncollect',
    { target_type: targetType, target_id: targetId },
    { auth: true }
  )
}

/* ---------- 关注（user-follows） ---------- */

export function isFollowing(followUid: number): Promise<any> {
  return http.get<any>('/user-follows/is-following', { follow_uid: followUid }, { auth: true, silent: true })
}

/** 互关关系：{ is_following, is_follower, mutual } */
export function getRelation(followUid: number): Promise<any> {
  return http.get<any>('/user-follows/relation', { follow_uid: followUid }, { auth: true, silent: true })
}

export function follow(followUid: number): Promise<any> {
  return http.post<any>('/user-follows/follow', { follow_uid: followUid }, { auth: true })
}

export function unfollow(followUid: number): Promise<any> {
  return http.put<any>('/user-follows/unfollow', { follow_uid: followUid }, { auth: true })
}

/** 社交统计：{ follow, fans, moment, article, likes } */
export function getSocialStats(uid: number): Promise<any> {
  return http.get<any>('/user-follows/stats', { uid: uid }, { silent: true })
}
