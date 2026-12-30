<template>
  <span class="ai" :style="{ width: `${size}px`, height: `${size}px`, borderRadius: `${Math.round(size * 0.24)}px`, background: item.accent }" aria-hidden="true">
    <img v-if="/^https:/.test(item.icon)" :src="item.icon" alt="" />
    <Icon v-else :icon="item.icon || 'carbon:application'" :width="Math.round(size * 0.56)" />
  </span>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'
import type { StoreItem } from '../types'
withDefaults(defineProps<{ item: StoreItem; size?: number }>(), { size: 60 })
</script>

<style scoped>
.ai { flex: none; display: grid; place-items: center; color: #fff; overflow: hidden; box-shadow: inset 0 1px 0 rgb(255 255 255 / .28), inset 0 0 0 .5px rgb(0 0 0 / .12); }
.ai img { width: 100%; height: 100%; object-fit: cover; }
</style>
