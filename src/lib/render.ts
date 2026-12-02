import logoSvg from '../assets/logo.svg?raw'
import {
  BODY_WEIGHT,
  FONT_FAMILY,
  TITLE_WEIGHT,
  computeLayout,
  cssFont,
  type TextBlock,
} from './layout'
import type { Settings } from './settings'

const logoCache = new Map<string, Promise<HTMLImageElement>>()

/** 指定色に塗り替えたロゴ画像を読み込む */
function loadLogo(color: string): Promise<HTMLImageElement> {
  let promise = logoCache.get(color)
  if (!promise) {
    const svg = logoSvg.replace(/fill:\s*#[0-9a-fA-F]+/, `fill: ${color}`)
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
    promise = new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = url
    })
    logoCache.set(color, promise)
  }
  return promise
}

/** 描画に必要なフォント（使用する文字を含むサブセット）を読み込む */
async function loadFonts(settings: Settings) {
  await Promise.all([
    document.fonts.load(
      `${TITLE_WEIGHT} 16px ${FONT_FAMILY}`,
      settings.title || ' ',
    ),
    document.fonts.load(
      `${BODY_WEIGHT} 16px ${FONT_FAMILY}`,
      settings.body.join('\n') || ' ',
    ),
  ])
}

/**
 * CSSのline-heightと同じ規則（ハーフ・レディング）で行を配置する。
 * キャンバス上に重ねた編集用のテキストエリアと位置がぴったり揃う。
 */
function drawBlock(ctx: CanvasRenderingContext2D, x: number, b: TextBlock) {
  ctx.font = cssFont(b)
  const m = ctx.measureText(' ')
  const ascent = m.fontBoundingBoxAscent
  const descent = m.fontBoundingBoxDescent
  const offset = (b.lineHeight - (ascent + descent)) / 2 + ascent
  b.lines.forEach((line, i) => {
    ctx.fillText(line, x, b.top + i * b.lineHeight + offset)
  })
}

export async function render(canvas: HTMLCanvasElement, settings: Settings) {
  const { width, height } = settings
  const [logo] = await Promise.all([
    settings.showLogo ? loadLogo(settings.foreground) : null,
    loadFonts(settings),
  ])

  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2Dコンテキストが取得できませんでした')

  const layout = computeLayout(settings)

  ctx.fillStyle = settings.background
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = settings.foreground
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'

  drawBlock(ctx, layout.margin, layout.title)
  for (const p of layout.paragraphs) drawBlock(ctx, layout.margin, p)

  if (logo) {
    const { x, y, width, height } = layout.logo
    ctx.drawImage(logo, x, y, width, height)
  }
}
