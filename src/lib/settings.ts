export interface Settings {
  /** キャンバスの幅(px) */
  width: number
  /** キャンバスの高さ(px) */
  height: number
  /** 背景色 */
  background: string
  /** 文字・ロゴの色 */
  foreground: string
  /** タイトル（複数行可） */
  title: string
  /** 本文の段落。段落の中は改行で行を分ける */
  body: string[]
  /** タイトルの文字サイズ（キャンバス高さに対する%） */
  titleSize: number
  /** 本文の文字サイズ（キャンバス高さに対する%） */
  bodySize: number
  /** 余白（キャンバス高さに対する%） */
  margin: number
  /** ロゴを表示するか */
  showLogo: boolean
  /** ロゴの幅（キャンバス高さに対する%） */
  logoSize: number
}

export const defaultSettings: Settings = {
  width: 1920,
  height: 1080,
  background: '#000000',
  foreground: '#ffffff',
  title: '葉桜と魔笛',
  body: [
    '筑波大学人形劇団NEU',
    '2026.11.21 筑波大学総合研究棟A111\nつくばSKIPアカデミー 芸術学実習',
  ],
  titleSize: 5,
  bodySize: 3.4,
  margin: 8,
  showLogo: true,
  logoSize: 55,
}

export const sizePresets = [
  { label: 'FHD 16:9', width: 1920, height: 1080 },
  { label: '4K 16:9', width: 3840, height: 2160 },
  { label: 'HD 16:9', width: 1280, height: 720 },
  { label: '4:3', width: 1440, height: 1080 },
  { label: 'SD 4:3', width: 640, height: 480 },
]

export function serialize(settings: Settings): string {
  return encodeURIComponent(JSON.stringify(settings))
}

export function deserialize(str: string): Settings {
  return { ...defaultSettings, ...JSON.parse(decodeURIComponent(str)) }
}
