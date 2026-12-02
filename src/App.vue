<template>
  <StageEditor />
  <FloatingToolbar />
  <a
    class="repo"
    :href="pkg.homepage"
    target="_blank"
    rel="noopener noreferrer"
    title="GitHub"
    aria-label="GitHub"
  >
    <MaterialIcon name="code" :size="20" />
  </a>
</template>

<script setup lang="ts">
import pkg from '../package.json'
import MaterialIcon from './components/MaterialIcon.vue'
import FloatingToolbar from './components/FloatingToolbar.vue'
import StageEditor from './components/StageEditor.vue'
</script>

<style scoped>
.repo {
  position: fixed;
  top: 16px;
  right: 16px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: #999;
  transition:
    color 0.15s,
    background 0.15s;
}

.repo:hover {
  color: #333;
  background: rgba(0, 0, 0, 0.05);
}
</style>
