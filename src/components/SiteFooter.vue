<template>
  <footer v-if="!embedded" class="foot"><div class="wrap in">
    <span>© {{ new Date().getFullYear() }} ClawLego</span>
    <a href="https://clawlego.com" target="_blank" rel="noreferrer">官网</a>
    <a href="https://github.com/ai-clawbase/clawlego-store" target="_blank" rel="noreferrer">GitHub</a>
  </div></footer>
</template>

<script setup lang="ts">
import { embedded } from '../catalog'
</script>

<style scoped>
.foot { margin-top: 72px; border-top: 1px solid var(--line); color: var(--ink-3); font-size: 13px; }
.in { display: flex; gap: 24px; padding-top: 22px; padding-bottom: 32px; } .in span { margin-right: auto; } a:hover { color: var(--ink); text-decoration: underline; }
</style>
