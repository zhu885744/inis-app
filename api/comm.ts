import { http } from './request'
import { APP_SOURCE } from '@/config/env'

/** 登录返回：token + 用户信息 */
export interface LoginResult {
  token: string
  user: any
  valid_time?: number
}

/**
 * 账号密码登录
 *
 * 不发送 X-Gorgon / X-Argus / X-Khronos 三个头就是明文登录（后端只在命中正则时走 AES 分支），
 * 安全性由 HTTPS 保证。
 */
export function login(account: string, password: string): Promise<LoginResult> {
  return http.post<LoginResult>('/comm/login', {
    source: APP_SOURCE,
    account: account,
    password: password
  })
}

/**
 * 注册
 * - 不传 code：只发验证码（业务码 201，data 为空）
 * - 传了 code：完成注册，返回登录态；站点开启人工审核时返回 { need_audit: true } 且没有 token
 */
export function register(data: {
  social: string
  code?: string
  password?: string
  account?: string
  nickname?: string
}): Promise<any> {
  return http.post<any>('/comm/register', { source: APP_SOURCE, ...data })
}

/**
 * 验证码登录
 * - 不传 code：给 social 发登录验证码
 * - 传了 code：免密登录
 */
export function signCode(data: { social: string; code?: string }): Promise<any> {
  return http.post<any>('/comm/sign-code', { source: APP_SOURCE, ...data })
}

/**
 * 重置密码
 * - 不传 code / password：发重置验证码
 * - 传 code + password：完成重置
 */
export function resetPassword(data: { social: string; code?: string; password?: string }): Promise<any> {
  return http.post<any>('/comm/reset-password', { source: APP_SOURCE, ...data })
}

/** 校验登录态（renew 时顺带续期） */
export function checkToken(renew: boolean = false): Promise<LoginResult> {
  return http.post<LoginResult>('/comm/check-token', { renew: renew }, { auth: true, silent: true })
}

/** 退出登录 */
export function logout(): Promise<any> {
  return http.post<any>('/comm/logout', {}, { silent: true })
}
