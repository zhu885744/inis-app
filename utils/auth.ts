import { isLogin, uid } from '@/stores/user'
import { toLogin } from '@/utils/nav'
import { toast } from '@/utils/toast'

/** 需要登录的操作统一入口：未登录先提示，再跳登录页 */
export function requireLogin(tip: string = '请先登录后再操作'): boolean {
  if (isLogin.value) return true
  toast(tip)
  toLogin()
  return false
}

/** 当前用户 id（未登录为 0） */
export function currentUid(): number {
  return Number(uid.value)
}
