<template>
  <!-- eslint-disable vue/no-v-html -- 同梱のSVGのみを描画する -->
  <span
    class="material-icon"
    :style="{ fontSize: `${size}px` }"
    aria-hidden="true"
    v-html="icons[name]"
  />
</template>

<script setup lang="ts">
import { icons, type IconName } from '../lib/icons'

withDefaults(defineProps<{ name: IconName; size?: number }>(), { size: 24 })
</script>

<style scoped>
.material-icon {
  display: inline-flex;
  flex: none;
  width: 1em;
  height: 1em;
}

.material-icon :deep(svg) {
  width: 100%;
  height: 100%;
  fill: currentColor;
}
</style>
