import type { Settings } from './settings'

/**
 * 欧文はInter、和文はZen Kaku Gothic Antiqueで組む（混植）。
 * Interに含まれない文字は、ブラウザが次の書体にフォールバックして描画する。
 */
export const FONT_FAMILY = '"Inter", "Zen Kaku Gothic Antique", sans-serif'
/** 書体のウェイトはタイトル・本文ともMedium */
export const TITLE_WEIGHT = 500
export const BODY_WEIGHT = 500
export const TITLE_LINE_HEIGHT = 1.4
export const BODY_LINE_HEIGHT = 1.5
/** 空行（段落区切り）で空ける余白。1行分（文字サイズ×行の高さ）より小さくする */
export const PARAGRAPH_GAP = 0.8
/** この高さ以上のキャンバスでは、文字サイズを高さに比例させる */
export const REFERENCE_HEIGHT = 1080
/**
 * 基準より小さいキャンバスで文字を相対的にどれだけ大きくするか。
 * 0なら常に高さに比例、1なら常に同じピクセル数になる。
 */
const SMALL_CANVAS_COMPENSATION = 0.5
/** ロゴSVGの縦横比 (viewBox: 420.48 x 100.02) */
export const LOGO_ASPECT = 100.02 / 420.48

/**
 * 文字やロゴのサイズに掛ける倍率。
 * 小さいキャンバスでは文字が潰れて読めなくならないよう、相対的に大きくする。
 * 基準以上の高さでは1（FHDと4Kは同じレイアウトになる）。
 */
export function textScale(height: number): number {
  if (height >= REFERENCE_HEIGHT) return 1
  return (REFERENCE_HEIGHT / height) ** SMALL_CANVAS_COMPENSATION
}

/** 空行（空白だけの行も含む）で段落を分ける */
export function splitByBlankLines(text: string): string[] {
  return text.split(/\n[^\S\n]*\n/)
}

/** 編集を終えたときに、余分な空行や空の段落を取り除く */
export function normalizeParagraphs(paragraphs: string[]): string[] {
  const result = paragraphs
    .flatMap(splitByBlankLines)
    .map((p) => p.replace(/^\n+|\s+$/g, ''))
    .filter((p) => p.length > 0)
  return result.length > 0 ? result : ['']
}

export interface TextBlock {
  top: number
  size: number
  lineHeight: number
  weight: number
  lines: string[]
}

export interface Layout {
  margin: number
  /** タイトルの文字サイズ */
  titleSize: number
  /** 本文の文字サイズ */
  bodySize: number
  title: TextBlock
  paragraphs: TextBlock[]
  logo: { x: number; y: number; width: number; height: number }
}

/** キャンバス上の各要素の位置を求める（寸法はすべてキャンバスのpx） */
export function computeLayout(settings: Settings): Layout {
  const { width, height } = settings
  const unit = height / 100
  const scale = textScale(height)
  const margin = settings.margin * unit
  const titleSize = settings.titleSize * unit * scale
  const bodySize = settings.bodySize * unit * scale

  let y = margin
  const titleLines = settings.title.split('\n')
  const title: TextBlock = {
    top: y,
    size: titleSize,
    lineHeight: titleSize * TITLE_LINE_HEIGHT,
    weight: TITLE_WEIGHT,
    lines: titleLines,
  }
  y += titleLines.length * title.lineHeight + bodySize * PARAGRAPH_GAP

  const paragraphs = settings.body.map((p) => {
    const lines = p.split('\n')
    const block: TextBlock = {
      top: y,
      size: bodySize,
      lineHeight: bodySize * BODY_LINE_HEIGHT,
      weight: BODY_WEIGHT,
      lines,
    }
    y += lines.length * block.lineHeight + bodySize * PARAGRAPH_GAP
    return block
  })

  const logoWidth = settings.logoSize * unit * scale
  const logoHeight = logoWidth * LOGO_ASPECT
  const logoMargin = margin * 0.6

  return {
    margin,
    titleSize,
    bodySize,
    title,
    paragraphs,
    logo: {
      x: width - logoMargin - logoWidth,
      y: height - logoMargin - logoHeight,
      width: logoWidth,
      height: logoHeight,
    },
  }
}

export const cssFont = (block: Pick<TextBlock, 'weight' | 'size'>) =>
  `${block.weight} ${block.size}px ${FONT_FAMILY}`
