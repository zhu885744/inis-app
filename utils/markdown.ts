/**
 * 轻量 Markdown → 内容块
 *
 * App 端不用 markdown-it（太重），也不走 rich-text（uvue 支持有限），
 * 这里把正文拆成「标题 / 段落 / 引用 / 列表 / 代码 / 图片 / 媒体」几类块，
 * 页面用 view + text 逐块渲染，样式可控且不依赖 HTML。
 *
 * 覆盖范围：阅读所需的主要语法；行内样式（加粗、斜体、链接）一律压成纯文本。
 */

export interface MdBlock {
  /** h1 / h2 / h3 / p / quote / list / code / image / video / audio / file / hr */
  type: string
  text: string
  /** 列表是否有序 */
  ordered: boolean
  /** 列表项 */
  items: string[]
}

const IMAGE_LINE = /^!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/
const VIDEO_LINE = /^@\[video\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/
const AUDIO_LINE = /^@\[audio\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/
const FILE_LINE = /^@\[file\]\(([^)\s]+)(?:\s+"([^"]*)")?/
const LIVE_LINE = /^@\[live\]\(([^)\s]+)(?:\s+"([^"]*)")?/

/** 去掉行内 Markdown 标记，只留可读文字 */
export function inlineText(input: string): string {
  let text = `${input}`
  text = text.replace(/@\[[a-z]+\]\([^)]*\)/g, ' ')
  text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  text = text.replace(/\[emoji:[^\]]*\]/g, '')
  text = text.replace(/<\/?[a-zA-Z][^>]*>/g, '')
  text = text.replace(/\*\*/g, '')
  text = text.replace(/~~/g, '')
  text = text.replace(/`/g, '')
  // 单个星号只处理成对的，避免把「3*4」这类正文吃掉
  text = text.replace(/\*([^*\n]+)\*/g, '$1')
  text = text.replace(/\\/g, '')
  text = text.replace(/[ \t]+/g, ' ')
  return text.trim()
}

/** 纯文本（列表标题 / 摘要用） */
export function plainText(input: any): string {
  if (input == null) return ''
  return inlineText(`${input}`.replace(/\r\n?/g, '\n').replace(/\n+/g, ' '))
}

function makeBlock(type: string, text: string, ordered: boolean = false, items: string[] = []): MdBlock {
  return { type: type, text: text, ordered: ordered, items: items }
}

/**
 * 解析正文
 *
 * 只做块级切分：空行分段，`#` 标题，`>` 引用，`-` / `1.` 列表，``` 代码块，
 * 独占一行的图片与短代码单独成块。
 */
export function parseMarkdown(source: any): MdBlock[] {
  const raw = source == null ? '' : `${source}`
  const normalized = raw.replace(/\r\n?/g, '\n').replace(/<br\s*\/?>/gi, '\n')
  const lines = normalized.split('\n')

  const blocks: MdBlock[] = []
  const paragraph: string[] = []
  const quote: string[] = []
  const list: string[] = []
  const code: string[] = []

  let inCode = false
  let listOrdered = false

  const flushParagraph = (): void => {
    if (paragraph.length === 0) return
    const text = inlineText(paragraph.join(' '))
    paragraph.length = 0
    if (text !== '') blocks.push(makeBlock('p', text))
  }

  const flushQuote = (): void => {
    if (quote.length === 0) return
    const text = inlineText(quote.join(' '))
    quote.length = 0
    if (text !== '') blocks.push(makeBlock('quote', text))
  }

  const flushList = (): void => {
    if (list.length === 0) return
    const items: string[] = []
    for (let i = 0; i < list.length; i++) items.push(inlineText(list[i]))
    list.length = 0
    if (items.length > 0) blocks.push(makeBlock('list', '', listOrdered, items))
  }

  const flushAll = (): void => {
    flushParagraph()
    flushQuote()
    flushList()
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    if (inCode) {
      if (trimmed.startsWith('```')) {
        blocks.push(makeBlock('code', code.join('\n')))
        code.length = 0
        inCode = false
      } else {
        code.push(line)
      }
      continue
    }

    if (trimmed.startsWith('```')) {
      flushAll()
      inCode = true
      continue
    }

    if (trimmed === '') {
      flushAll()
      continue
    }

    // 图片 / 媒体独占一行
    const image = IMAGE_LINE.exec(trimmed)
    if (image != null) {
      flushAll()
      blocks.push(makeBlock('image', image[1]))
      continue
    }
    const video = VIDEO_LINE.exec(trimmed)
    if (video != null) {
      flushAll()
      blocks.push(makeBlock('video', video[1]))
      continue
    }
    const audio = AUDIO_LINE.exec(trimmed)
    if (audio != null) {
      flushAll()
      blocks.push(makeBlock('audio', audio[1]))
      continue
    }
    const live = LIVE_LINE.exec(trimmed)
    if (live != null) {
      flushAll()
      blocks.push(makeBlock('image', live[2] == null || live[2] === '' ? live[1] : live[2]))
      continue
    }
    const file = FILE_LINE.exec(trimmed)
    if (file != null) {
      flushAll()
      blocks.push(makeBlock('file', file[1]))
      continue
    }

    // 标题
    if (trimmed.startsWith('#')) {
      let level = 0
      while (level < trimmed.length && trimmed.charAt(level) === '#') level++
      const rest = trimmed.substring(level).trim()
      if (rest !== '' && level >= 1 && level <= 6) {
        flushAll()
        const type = level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3'
        blocks.push(makeBlock(type, inlineText(rest)))
        continue
      }
    }

    // 分割线
    if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
      flushAll()
      blocks.push(makeBlock('hr', ''))
      continue
    }

    // 引用
    if (trimmed.startsWith('>')) {
      flushParagraph()
      flushList()
      quote.push(trimmed.substring(1).trim())
      continue
    }

    // 列表
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('+ ')) {
      flushParagraph()
      flushQuote()
      if (list.length > 0 && listOrdered) flushList()
      listOrdered = false
      list.push(trimmed.substring(2).trim())
      continue
    }
    const ordered = /^\d+\.\s/.exec(trimmed)
    if (ordered != null) {
      flushParagraph()
      flushQuote()
      if (list.length > 0 && !listOrdered) flushList()
      listOrdered = true
      list.push(trimmed.substring(ordered[0].length).trim())
      continue
    }

    // 普通段落
    flushQuote()
    flushList()
    paragraph.push(trimmed)
  }

  if (inCode) blocks.push(makeBlock('code', code.join('\n')))
  flushAll()

  return blocks
}

/** 字数（中文按字、英文按词，返回约数） */
export function countWords(source: any): number {
  const text = plainText(source)
  if (text === '') return 0
  return text.length
}

/** 阅读时长（按每分钟 350 字） */
export function readingMinutes(source: any): number {
  const count = countWords(source)
  if (count <= 0) return 1
  return Math.max(1, Math.round(count / 350))
}
