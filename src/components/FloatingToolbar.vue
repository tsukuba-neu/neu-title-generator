<template>
  <div ref="root" class="toolbar-wrap">
    <Transition name="pop">
      <div v-if="panel === 'size'" class="panel" role="dialog">
        <div class="presets">
          <button
            v-for="preset in sizePresets"
            :key="preset.label"
            class="preset"
            :class="{
              active:
                preset.width === settings.width &&
                preset.height === settings.height,
            }"
            :title="preset.label"
            @click="applyPreset(preset)"
          >
            <span
              class="preset-shape"
              :style="{
                width: `${(preset.width / preset.height) * 22}px`,
              }"
            />
            <span class="preset-num">{{ preset.height }}</span>
          </button>
        </div>
        <div class="dims">
          <label class="dim" title="幅">
            <MaterialIcon name="arrow_range" :size="18" />
            <input
              v-model.lazy.number="settings.width"
              type="number"
              min="16"
              max="8192"
              aria-label="幅"
            />
          </label>
          <span class="times">×</span>
          <label class="dim" title="高さ">
            <MaterialIcon name="height" :size="18" />
            <input
              v-model.lazy.number="settings.height"
              type="number"
              min="16"
              max="8192"
              aria-label="高さ"
            />
          </label>
        </div>
      </div>
    </Transition>

    <Transition name="pop">
      <div v-if="panel === 'adjust'" class="panel" role="dialog">
        <label v-for="r in ranges" :key="r.key" class="range" :title="r.label">
          <MaterialIcon :name="r.icon" :size="20" class="range-icon" />
          <input
            v-model.number="settings[r.key]"
            type="range"
            :min="r.min"
            :max="r.max"
            step="0.1"
            :aria-label="r.label"
            :disabled="r.key === 'logoSize' && !settings.showLogo"
          />
          <button
            v-if="r.key === 'logoSize'"
            class="icon-btn small"
            :class="{ off: !settings.showLogo }"
            :title="settings.showLogo ? 'ロゴを隠す' : 'ロゴを表示'"
            :aria-pressed="settings.showLogo"
            @click.prevent="settings.showLogo = !settings.showLogo"
          >
            <MaterialIcon
              :name="settings.showLogo ? 'visibility' : 'visibility_off'"
              :size="18"
            />
          </button>
        </label>
      </div>
    </Transition>

    <div class="toolbar">
      <div class="swatches">
        <label
          class="swatch bg"
          :style="{ background: settings.background }"
          title="背景色"
        >
          <input
            v-model="settings.background"
            type="color"
            aria-label="背景色"
          />
        </label>
        <label
          class="swatch fg"
          :style="{ background: settings.foreground }"
          title="文字色"
        >
          <input
            v-model="settings.foreground"
            type="color"
            aria-label="文字色"
          />
        </label>
        <button
          class="swap"
          title="入れ替え"
          aria-label="色を入れ替え"
          @click="swap"
        >
          <MaterialIcon name="swap_horiz" :size="14" />
        </button>
      </div>

      <span class="divider" />

      <button
        class="icon-btn"
        :class="{ active: panel === 'size' }"
        title="キャンバスサイズ"
        aria-label="キャンバスサイズ"
        @click="toggle('size')"
      >
        <MaterialIcon name="aspect_ratio" :size="22" />
      </button>
      <button
        class="icon-btn"
        :class="{ active: panel === 'adjust' }"
        title="レイアウト"
        aria-label="レイアウト"
        @click="toggle('adjust')"
      >
        <MaterialIcon name="tune" :size="22" />
      </button>
      <button
        class="icon-btn"
        title="初期状態に戻す"
        aria-label="初期状態に戻す"
        @click="reset"
      >
        <MaterialIcon name="restart_alt" :size="22" />
      </button>

      <span class="divider" />

      <button
        class="icon-btn primary"
        title="PNGで保存 (⌘S)"
        aria-label="PNGで保存"
        @click="downloadPng"
      >
        <MaterialIcon name="download" :size="22" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { IconName } from '../lib/icons'
import MaterialIcon from './MaterialIcon.vue'
import { onMounted, onUnmounted, ref } from 'vue'
import { sizePresets } from '../lib/settings'
import { downloadPng, resetSettings, settings } from '../lib/store'

type Panel = 'size' | 'adjust'
const panel = ref<Panel | null>(null)
const root = ref<HTMLDivElement>()

function toggle(p: Panel) {
  panel.value = panel.value === p ? null : p
}

type NumericKey = 'titleSize' | 'bodySize' | 'margin' | 'logoSize'
const ranges: {
  key: NumericKey
  label: string
  icon: IconName
  min: number
  max: number
}[] = [
  {
    key: 'titleSize',
    label: 'タイトルの大きさ',
    icon: 'title',
    min: 1,
    max: 15,
  },
  {
    key: 'bodySize',
    label: '本文の大きさ',
    icon: 'text_fields',
    min: 1,
    max: 10,
  },
  { key: 'margin', label: '余白', icon: 'padding', min: 0, max: 30 },
  { key: 'logoSize', label: 'ロゴの大きさ', icon: 'image', min: 10, max: 150 },
]

function applyPreset(preset: { width: number; height: number }) {
  settings.width = preset.width
  settings.height = preset.height
}

function swap() {
  ;[settings.background, settings.foreground] = [
    settings.foreground,
    settings.background,
  ]
}

function reset() {
  if (!window.confirm('入力中の内容をすべて初期状態に戻します。')) return
  resetSettings()
}

/* パネルの外側をクリックしたら閉じる */
function onPointerDown(e: PointerEvent) {
  if (!root.value?.contains(e.target as Node)) panel.value = null
}

function onKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key === 's') {
    e.preventDefault()
    downloadPng()
  } else if (e.key === 'Escape') {
    panel.value = null
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', onPointerDown)
  document.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.toolbar-wrap {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  z-index: 10;
}

.toolbar,
.panel {
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(20px) saturate(1.6);
  -webkit-backdrop-filter: blur(20px) saturate(1.6);
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.06),
    0 8px 32px rgba(0, 0, 0, 0.14);
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px;
  border-radius: 16px;
}

.divider {
  width: 1px;
  height: 22px;
  margin: 0 4px;
  background: rgba(0, 0, 0, 0.1);
}

.icon-btn {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 11px;
  background: transparent;
  color: #2a2a2a;
  cursor: pointer;
  transition:
    background 0.15s,
    transform 0.1s;
}

.icon-btn:hover {
  background: rgba(0, 0, 0, 0.06);
}

.icon-btn:active {
  transform: scale(0.94);
}

.icon-btn.active {
  background: rgba(0, 0, 0, 0.09);
}

.icon-btn.primary {
  background: #1d1d1f;
  color: #fff;
}

.icon-btn.primary:hover {
  background: #3a3a3c;
}

.icon-btn.small {
  width: 30px;
  height: 30px;
  border-radius: 8px;
}

.icon-btn.off {
  color: #aaa;
}

/* 前景色・背景色のスウォッチ */
.swatches {
  position: relative;
  width: 48px;
  height: 40px;
  margin: 0 2px;
}

.swatch {
  position: absolute;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  box-shadow:
    0 0 0 2px #fff,
    0 0 0 3px rgba(0, 0, 0, 0.14);
  cursor: pointer;
  transition: transform 0.12s;
}

.swatch:hover {
  transform: scale(1.08);
  z-index: 2;
}

.swatch.bg {
  left: 4px;
  top: 4px;
}

.swatch.fg {
  left: 16px;
  top: 12px;
}

.swatch input {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.swap {
  position: absolute;
  right: 0;
  top: 0;
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #666;
  cursor: pointer;
}

.swap:hover {
  background: rgba(0, 0, 0, 0.08);
  color: #111;
}

/* ポップオーバー */
.panel {
  padding: 12px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.presets {
  display: flex;
  gap: 6px;
}

.preset {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  min-width: 56px;
  height: 60px;
  padding: 8px 6px 6px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #555;
  cursor: pointer;
  font: inherit;
}

.preset:hover {
  background: rgba(0, 0, 0, 0.05);
}

.preset.active {
  background: #1d1d1f;
  color: #fff;
}

.preset-shape {
  display: block;
  height: 22px;
  border: 1.5px solid currentColor;
  border-radius: 3px;
}

.preset-num {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

.dims {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.dim {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  height: 34px;
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.05);
  color: #777;
}

.dim input {
  width: 52px;
  border: none;
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: #1d1d1f;
  outline: none;
  appearance: textfield;
  -moz-appearance: textfield;
}

.dim input::-webkit-inner-spin-button,
.dim input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.times {
  color: #aaa;
  font-size: 12px;
}

.range {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 260px;
  min-height: 30px;
  padding-left: 4px;
}

.range-icon {
  flex: none;
  color: #555;
}

.range input {
  flex: 1;
  accent-color: #1d1d1f;
}

.range input:disabled {
  opacity: 0.35;
}

.pop-enter-active,
.pop-leave-active {
  transition:
    opacity 0.16s,
    transform 0.16s;
}

.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.98);
}
</style>
