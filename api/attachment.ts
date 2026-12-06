import { resolveUrl } from './request'
import { getToken } from '@/utils/storage'

/**
 * 图片上传（attachment/batch，需登录）
 *
 * uni.request 发不了文件，必须走 uni.uploadFile；它没有统一业务码处理，
 * 所以这里自己解析响应体。小程序端一次只能带一个文件，统一按单文件循环上传。
 * 428（滑块风控）在 App 端暂不支持，直接抛出后端文案。
 */
export function uploadImage(filePath: string): Promise<string> {
  const token = getToken()

  return new Promise<string>((resolve, reject) => {
    uni.uploadFile({
      url: resolveUrl('/attachment/batch'),
      filePath: filePath,
      name: 'file',
      header: token === '' ? {} : { Authorization: token },
      success: (res) => {
        let body: any = res.data
        if (typeof body === 'string') {
          try {
            body = JSON.parse(body as string)
          } catch (e) {
            reject(new Error('上传响应解析失败'))
            return
          }
        }
        if (body == null) {
          reject(new Error('上传失败'))
          return
        }
        if (Number(body.code) === 428) {
          reject(new Error('操作太频繁，请稍后再试'))
          return
        }
        if (Number(body.code) !== 200) {
          reject(new Error(body.msg == null ? '上传失败' : `${body.msg}`))
          return
        }
        const results: any[] = body.data == null || body.data.results == null ? [] : body.data.results
        for (let i = 0; i < results.length; i++) {
          const url = results[i].full_url
          if (url != null && `${url}` !== '') {
            resolve(`${url}`)
            return
          }
        }
        reject(new Error('上传失败：未返回文件地址'))
      },
      fail: (err) => {
        reject(new Error('上传失败，请检查网络'))
      }
    })
  })
}

/** 选图并逐张上传，返回失败数（成功地址会 push 进 urls） */
export async function pickAndUploadImages(max: number, urls: string[]): Promise<number> {
  const remain = max - urls.length
  if (remain <= 0) return 0

  let paths: string[] = []
  try {
    const res: any = await new Promise<any>((resolve, reject) => {
      uni.chooseImage({
        count: remain,
        sizeType: ['compressed'],
        success: (r: any) => resolve(r),
        fail: (e: any) => reject(e)
      })
    })
    const list: any[] = res.tempFilePaths == null ? [] : res.tempFilePaths
    for (let i = 0; i < list.length; i++) paths.push(`${list[i]}`)
  } catch (e) {
    return 0
  }

  let failed = 0
  for (let i = 0; i < paths.length; i++) {
    try {
      const url = await uploadImage(paths[i])
      urls.push(url)
    } catch (e) {
      failed++
    }
  }
  return failed
}
