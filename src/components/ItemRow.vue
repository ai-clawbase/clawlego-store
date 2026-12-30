<template>
  <li class="row">
    <router-link class="to" :to="`/item/${item.kind}/${item.id}`">
      <AppIcon :item="item" :size="56" />
      <span class="txt"><b>{{ item.name }}</b><span>{{ item.tagline }}</span></span>
    </router-link>
    <GetButton :item="item" />
  </li>
</template>

<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import GetButton from './GetButton.vue'
import type { StoreItem } from '../types'
defineProps<{ item: StoreItem }>()
</script>

<style scoped>
.row { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 12px 0; border-top: 1px solid var(--line); }
.to { flex: 1; min-width: 0; display: flex; align-items: center; gap: 14px; border-radius: 12px; }
.txt { min-width: 0; display: grid; gap: 1px; }
.txt b { font-size: 15px; font-weight: 600; }
.to:hover b { color: var(--act); }
.txt span { font-size: 13px; line-height: 1.4; color: var(--ink-3); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
</style>
