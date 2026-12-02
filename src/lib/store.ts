import { reactive, watch } from 'vue'
import pkg from '../../package.json'
import { render } from './render'
import {
  defaultSettings,
  deserialize,
  serialize,
  type Settings,
} from './settings'

function loadFromHash(): Settings {
  const hash = location.hash.slice(1)
  if (hash) {
    try {
      return deserialize(hash)
    } catch (e) {
      console.warn('URL hashのデータがparseできませんでした', e)
    }
  }
  return { ...defaultSettings, body: [...defaultSettings.body] }
}

/** アプリ全体で共有する設定。URLのhashに保存される */
export const settings = reactive<Settings>(loadFromHash())

watch(settings, () => {
  history.replaceState(null, '', `#${serialize(settings)}`)
  const title = settings.title.trim().replace(/\n/g, ' ')
  document.title = title ? `${title} - ${pkg.name}` : pkg.name
})

export function resetSettings() {
  Object.assign(settings, {
    ...defaultSettings,
    body: [...defaultSettings.body],
  })
}

export async function downloadPng() {
  const canvas = document.createElement('canvas')
  await render(canvas, { ...settings, body: [...settings.body] })
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  )
  if (!blob) return
  const name =
    settings.title
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[\\/:*?"<>|／]/g, '_') || 'title'
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${name}.png`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
