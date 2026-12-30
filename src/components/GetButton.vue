<template>
  <!-- 桌面里：真的安装。浏览器里：去详情页，那里说怎么装。 -->
  <button v-if="embedded" class="get" :class="[view.action, { big }]" :disabled="view.action === 'installing' || view.action === 'installed'" :aria-label="`${label}：${item.name}`" @click.stop.prevent="requestInstall(item)">{{ label }}</button>
  <router-link v-else-if="!big" class="get" :to="`/item/${item.kind}/${item.id}`" :aria-label="`查看：${item.name}`">查看</router-link>
  <a v-else class="get big idle" href="https://clawlego.com" target="_blank" rel="noreferrer">下载 ClawLego</a>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { embedded } from '../catalog'
import { installState, requestInstall } from '../install'
import type { StoreItem } from '../types'

const props = defineProps<{ item: StoreItem; big?: boolean }>()
const view = computed(() => installState(props.item))
const label = computed(() => ({ idle: '获取', installing: '安装中…', installed: '已安装', upgradable: '更新', error: '重试' })[view.value.action])
</script>

<style scoped>
.get { flex: none; display: inline-grid; place-items: center; min-width: 68px; height: 30px; padding: 0 16px; border: 0; border-radius: 15px; background: var(--act-bg); color: var(--act); font-size: 14px; font-weight: 600; white-space: nowrap; cursor: pointer; transition: background .15s; }
.get:hover { background: color-mix(in srgb, var(--act-bg) 88%, var(--ink)); }
.get:disabled { cursor: default; background: transparent; color: var(--ink-3); font-weight: 400; }
.get.big { height: 36px; min-width: 96px; border-radius: 18px; font-size: 15px; }
.get.big:not(:disabled) { background: var(--solid); color: #fff; }
.get.big:not(:disabled):hover { background: color-mix(in srgb, var(--solid) 88%, #000); }
@media (pointer: coarse) { .get { height: 34px; border-radius: 17px; } .get.big { height: 44px; border-radius: 22px; } }
</style>
