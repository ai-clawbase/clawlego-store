<template>
  <header class="nav" :class="{ embedded }">
    <div class="wrap in">
      <router-link v-if="!embedded" to="/" class="brand">ClawLego 商店</router-link>
      <nav aria-label="商店">
        <router-link v-for="t in tabs" :key="t.key" :to="{ path: '/', query: t.key ? { kind: t.key } : {} }" :class="{ on: on === t.key }" :aria-current="on === t.key ? 'page' : undefined">{{ t.label }}</router-link>
      </nav>
      <form class="find" role="search" @submit.prevent>
        <Icon icon="carbon:search" width="16" aria-hidden="true" />
        <input :value="route.query.q || ''" type="search" placeholder="搜索" aria-label="搜索商店" @input="find(($event.target as HTMLInputElement).value)" />
      </form>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { embedded } from '../catalog'

const route = useRoute()
const router = useRouter()
const tabs = [{ key: '', label: '精选' }, { key: 'tpl', label: '智能应用' }, { key: 'smartfolder', label: '智能文件夹' }]
const on = computed(() => (route.name !== 'store' || route.query.q ? null : route.query.kind === 'smartspace' || route.query.category === 'smartspace' ? 'smartfolder' : String(route.query.kind || '')))
function find(q: string) {
  const to = { path: '/', query: q.trim() ? { q } : {} }
  // 接着打字时不留下一串历史
  void (route.query.q ? router.replace(to) : router.push(to))
}
</script>

<style scoped>
.nav { position: sticky; top: 0; z-index: 5; background: color-mix(in srgb, var(--bg) 86%, transparent); backdrop-filter: saturate(180%) blur(20px); -webkit-backdrop-filter: saturate(180%) blur(20px); border-bottom: 1px solid var(--line); }
.in { display: flex; align-items: center; gap: 28px; min-height: 56px; }
.brand { font-size: 17px; font-weight: 600; white-space: nowrap; }
nav { display: flex; gap: 4px; }
nav a { padding: 6px 12px; border-radius: 8px; font-size: 14px; color: var(--ink-2); white-space: nowrap; }
nav a:hover { color: var(--ink); }
nav a.on { background: var(--act-bg); color: var(--ink); font-weight: 600; }
.embedded nav { margin-left: -12px; }
.find { margin-left: auto; display: flex; align-items: center; gap: 8px; width: 220px; height: 34px; padding: 0 12px; border-radius: 10px; background: var(--act-bg); color: var(--ink-3); }
.find:focus-within { outline: 3px solid color-mix(in srgb, var(--solid) 45%, transparent); }
.find input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; font-size: 14px; color: var(--ink); }
.find input::placeholder { color: var(--ink-3); }
@media (max-width: 760px) {
  .in { flex-wrap: wrap; gap: 8px 12px; padding-top: 10px; padding-bottom: 10px; }
  .find { width: auto; flex: 1; min-width: 120px; font-size: 16px; }
  nav { order: 3; flex-basis: 100%; margin-left: -12px; }
  .find input { font-size: 16px; }
}
</style>
