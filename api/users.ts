import { http } from './request'

/** 用户公开资料（无需登录） */
export function getUserInfo(id: number): Promise<any> {
  return http.get<any>('/users/one', { id: id }, { silent: true })
}

/** 更新自己的资料：nickname / description / avatar 等 */
export function updateUser(data: any): Promise<any> {
  return http.put<any>('/users/update', data, { auth: true, loading: '保存中' })
}

/** 修改密码：old_password + password，或 email_code / phone_code + password */
export function changePassword(data: any): Promise<any> {
  return http.put<any>('/users/change-password', data, { auth: true, loading: '提交中' })
}

/** 给当前账号已绑定的邮箱 / 手机号发身份验证码 */
export function sendIdentityCode(mode: string = ''): Promise<any> {
  return http.put<any>('/users/verify-code', mode === '' ? {} : { mode: mode }, { auth: true })
}
