<template>
  <div ref="viewport" class="viewport">
    <div
      class="stage"
      :style="{
        width: `${settings.width * scale}px`,
        height: `${settings.height * scale}px`,
      }"
    >
      <div
        ref="surface"
        class="surface"
        :style="{
          width: `${settings.width}px`,
          height: `${settings.height}px`,
          transform: `scale(${scale})`,
          '--fg': settings.foreground,
          '--px': `${1 / scale}px`,
        }"
        @focusout="onFocusOut"
      >
        <canvas ref="canvas" class="canvas" />

        <textarea
          ref="titleEl"
          class="text"
          :style="blockStyle(layout.title)"
          :value="settings.title"
          placeholder="タイトル"
          aria-label="タイトル"
          spellcheck="false"
          @input="settings.title = ($event.target as HTMLTextAreaElement).value"
          @focus="focused = -1"
          @keydown="onKeydown(-1, $event)"
        />
        <textarea
          v-for="(p, i) in paragraphs"
          :key="i"
          :ref="(el) => (paragraphEls[i] = el as HTMLTextAreaElement)"
          class="text"
          :style="blockStyle(layout.paragraphs[i])"
          :value="p"
          :placeholder="paragraphs.length === 1 ? 'テキスト' : ''"
          aria-label="本文"
          spellcheck="false"
          @input="onParagraphInput(i, $event)"
          @focus="focused = i"
          @keydown="onKeydown(i, $event)"
        />

        <div
          v-if="focused !== null"
          class="focus-bar"
          :style="{
            left: `${layout.margin}px`,
            top: `${focusedBlock.top}px`,
            height: `${focusedBlock.lines.length * focusedBlock.lineHeight}px`,
          }"
        />

        <div
          v-if="settings.showLogo"
          class="logo"
          :class="{ dragging: isDraggingLogo }"
          :style="{
            left: `${layout.logo.x}px`,
            top: `${layout.logo.y}px`,
            width: `${layout.logo.width}px`,
            height: `${layout.logo.height}px`,
          }"
        >
          <div
            class="handle"
            title="ロゴの大きさ"
            @pointerdown="onLogoPointerDown"
          />
        </div>
      </div>

      <div
        v-if="focused !== null"
        class="size-chip"
        :style="{
          top: `${focusedBlock.top * scale}px`,
        }"
        @pointerdown.prevent
      >
        <button
          title="文字を小さく"
          aria-label="文字を小さく"
          @click="resize(-1)"
        >
          <MaterialIcon name="text_decrease" :size="18" />
        </button>
        <button
          title="文字を大きく"
          aria-label="文字を大きく"
          @click="resize(1)"
        >
          <MaterialIcon name="text_increase" :size="18" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  computeLayout,
  normalizeParagraphs,
  splitByBlankLines,
  textScale,
  type TextBlock,
} from '../lib/layout'
import { render } from '../lib/render'
import MaterialIcon from './MaterialIcon.vue'
import { settings } from '../lib/store'

const viewport = ref<HTMLDivElement>()
const surface = ref<HTMLDivElement>()
const canvas = ref<HTMLCanvasElement>()
const titleEl = ref<HTMLTextAreaElement>()
const paragraphEls = ref<HTMLTextAreaElement[]>([])

const layout = computed(() => computeLayout(settings))
const paragraphs = computed(() => settings.body)

/* ---------- 表示倍率 ---------- */

const scale = ref(1)
/** 画面下部のフローティングツールバーのぶん空けておく高さ */
const TOOLBAR_SPACE = 96
const PADDING = 48

function updateScale() {
  if (!viewport.value) return
  const { clientWidth, clientHeight } = viewport.value
  const s = Math.min(
    (clientWidth - PADDING * 2) / settings.width,
    (clientHeight - PADDING - TOOLBAR_SPACE) / settings.height,
  )
  scale.value = Math.max(0.01, s)
}

const resizeObserver = new ResizeObserver(updateScale)
onMounted(() => {
  if (viewport.value) resizeObserver.observe(viewport.value)
  redraw()
})
onUnmounted(() => resizeObserver.disconnect())
watch(() => [settings.width, settings.height], updateScale)

/* ---------- 描画 ---------- */

function isValidSize(n: number) {
  return Number.isFinite(n) && n >= 16 && n <= 8192
}

let renderId = 0
async function redraw() {
  if (!canvas.value) return
  if (!isValidSize(settings.width) || !isValidSize(settings.height)) return
  // 非同期のフォント読み込み中に設定が変わった場合、古い描画を破棄する
  const id = ++renderId
  const offscreen = document.createElement('canvas')
  await render(offscreen, { ...settings })
  if (id !== renderId) return
  canvas.value.width = offscreen.width
  canvas.value.height = offscreen.height
  canvas.value.getContext('2d')?.drawImage(offscreen, 0, 0)
}
watch(settings, redraw)

/* ---------- テキストの直接編集 ---------- */

const blockStyle = (b: TextBlock) => ({
  left: `${layout.value.margin}px`,
  top: `${b.top}px`,
  width: `${settings.width - layout.value.margin}px`,
  height: `${b.lines.length * b.lineHeight}px`,
  fontSize: `${b.size}px`,
  fontWeight: b.weight,
  lineHeight: `${b.lineHeight}px`,
})

/** フォーカス中のブロック（-1: タイトル、0以上: 本文の段落、null: なし） */
const focused = ref<number | null>(null)
const focusedBlock = computed(() =>
  focused.value === null || focused.value < 0
    ? layout.value.title
    : (layout.value.paragraphs[focused.value] ?? layout.value.title),
)

/** 段落 i の pos の位置にカーソルを置く（描画の更新を待ってから） */
async function placeCaret(i: number, pos: number) {
  await nextTick()
  const el = paragraphEls.value[i]
  if (!el) return
  el.focus()
  el.setSelectionRange(pos, pos)
}

function onParagraphInput(i: number, e: Event) {
  const el = e.target as HTMLTextAreaElement
  const pieces = splitByBlankLines(el.value)
  const parts = [...settings.body]
  parts.splice(i, 1, ...pieces)
  settings.body = parts
  if (pieces.length === 1) return

  // 空行が入力されたら段落を分け、カーソルを新しい段落へ移す
  let caret = el.selectionStart
  let k = 0
  const separators = el.value.match(/\n[^\S\n]*\n/g) ?? []
  while (k < pieces.length - 1 && caret > pieces[k].length) {
    caret -= pieces[k].length + separators[k].length
    k++
  }
  placeCaret(i + k, Math.max(0, caret))
}

/** 段落 i を前の段落とつなげる（間の空行を取り除き、改行1つにする） */
function mergeWithPrevious(i: number) {
  const parts = [...settings.body]
  const prev = parts[i - 1]
  parts.splice(i - 1, 2, `${prev}\n${parts[i]}`)
  settings.body = parts
  return prev.length
}

function focusBlock(i: number, atEnd: boolean) {
  const el = i < 0 ? titleEl.value : paragraphEls.value[i]
  if (!el) return
  el.focus()
  const pos = atEnd ? el.value.length : 0
  el.setSelectionRange(pos, pos)
}

function onKeydown(i: number, e: KeyboardEvent) {
  // 日本語入力の変換中のキー操作は、そのままIMEに任せる
  if (e.isComposing || e.keyCode === 229) return
  const el = e.target as HTMLTextAreaElement
  const { selectionStart: start, selectionEnd: end, value } = el
  const collapsed = start === end
  const count = settings.body.length

  if (e.key === 'Escape') {
    el.blur()
  } else if (e.key === 'ArrowUp' && collapsed && i >= 0) {
    if (!value.slice(0, start).includes('\n')) {
      e.preventDefault()
      focusBlock(i - 1, true)
    }
  } else if (e.key === 'ArrowDown' && collapsed && i < count - 1) {
    if (!value.slice(end).includes('\n')) {
      e.preventDefault()
      focusBlock(i + 1, false)
    }
  } else if (e.key === 'Backspace' && collapsed && start === 0 && i > 0) {
    // 段落の先頭でのBackspaceは、前の段落とつなげる
    e.preventDefault()
    const pos = mergeWithPrevious(i)
    placeCaret(i - 1, pos + 1)
  } else if (
    e.key === 'Delete' &&
    collapsed &&
    i >= 0 &&
    end === value.length &&
    i < count - 1
  ) {
    e.preventDefault()
    const pos = mergeWithPrevious(i + 1)
    placeCaret(i, pos)
  }
}

/** 編集を終えたら余分な空行を取り除く */
function onFocusOut(e: FocusEvent) {
  if (surface.value?.contains(e.relatedTarget as Node | null)) return
  focused.value = null
  settings.title = settings.title.replace(/\s+$/, '')
  settings.body = normalizeParagraphs(settings.body)
}

function resize(dir: 1 | -1) {
  const key = focused.value === -1 ? 'titleSize' : 'bodySize'
  const next = Math.round((settings[key] + dir * 0.2) * 10) / 10
  settings[key] = Math.min(15, Math.max(1, next))
}

/* ---------- ロゴの大きさをドラッグで変える ---------- */

const isDraggingLogo = ref(false)

function onLogoPointerDown(e: PointerEvent) {
  const handle = e.target as HTMLElement
  handle.setPointerCapture(e.pointerId)
  isDraggingLogo.value = true
  const right = layout.value.logo.x + layout.value.logo.width
  const unit = (settings.height / 100) * textScale(settings.height)

  const move = (ev: PointerEvent) => {
    const rect = surface.value!.getBoundingClientRect()
    const x = (ev.clientX - rect.left) / scale.value
    const size = (right - x) / unit
    settings.logoSize = Math.round(Math.min(150, Math.max(10, size)) * 10) / 10
  }
  const up = () => {
    isDraggingLogo.value = false
    handle.removeEventListener('pointermove', move)
    handle.removeEventListener('pointerup', up)
  }
  handle.addEventListener('pointermove', move)
  handle.addEventListener('pointerup', up)
}
</script>

<style scoped>
.viewport {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: calc(96px - 48px);
}

.stage {
  position: relative;
  flex: none;
}

.surface {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  box-shadow:
    0 calc(var(--px) * 2) calc(var(--px) * 8) rgba(0, 0, 0, 0.12),
    0 calc(var(--px) * 16) calc(var(--px) * 48) rgba(0, 0, 0, 0.18);
}

.canvas {
  position: absolute;
  inset: 0;
  display: block;
}

.text {
  position: absolute;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: transparent;
  caret-color: var(--fg);
  font-family: 'Zen Kaku Gothic Antique', sans-serif;
  white-space: pre;
  overflow: hidden;
  resize: none;
  outline: none;
  border-radius: calc(var(--px) * 2);
  cursor: text;
}

.focus-bar {
  position: absolute;
  width: calc(var(--px) * 3);
  margin-left: calc(var(--px) * -14);
  border-radius: calc(var(--px) * 2);
  background: color-mix(in srgb, var(--fg) 55%, transparent);
  pointer-events: none;
}

.text::selection {
  background: color-mix(in srgb, var(--fg) 30%, transparent);
}

.text::placeholder {
  color: color-mix(in srgb, var(--fg) 30%, transparent);
}

.logo {
  position: absolute;
}

.logo:hover,
.logo.dragging {
  box-shadow: 0 0 0 calc(var(--px) * 1)
    color-mix(in srgb, var(--fg) 35%, transparent);
}

.handle {
  position: absolute;
  left: calc(var(--px) * -7);
  top: calc(var(--px) * -7);
  width: calc(var(--px) * 14);
  height: calc(var(--px) * 14);
  border-radius: 50%;
  background: #fff;
  box-shadow:
    0 0 0 calc(var(--px) * 1) rgba(0, 0, 0, 0.3),
    0 calc(var(--px) * 1) calc(var(--px) * 4) rgba(0, 0, 0, 0.3);
  cursor: nwse-resize;
  opacity: 0;
  transition: opacity 0.15s;
  touch-action: none;
}

.logo:hover .handle,
.logo.dragging .handle {
  opacity: 1;
}

.size-chip {
  position: absolute;
  left: 0;
  transform: translateX(calc(-100% - 12px));
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 3px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border-radius: 10px;
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.06),
    0 4px 16px rgba(0, 0, 0, 0.16);
}

.size-chip button {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: #333;
  cursor: pointer;
}

.size-chip button:hover {
  background: rgba(0, 0, 0, 0.07);
}
</style>
