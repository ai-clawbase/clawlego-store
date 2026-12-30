<template>
  <SiteHeader />
  <main class="wrap">
    <p v-if="state === 'loading' && !item" class="say" role="status">正在打开…</p>
    <div v-else-if="!item" class="say"><p>{{ state === 'failed' ? '商店暂时打不开，请检查网络。' : '商店里没有这一项，可能已经下架了。' }}</p>
      <button v-if="state === 'failed'" class="link" @click="loadCatalog(true)">重试</button><router-link v-else class="link" to="/">回到商店</router-link></div>

    <article v-else>
      <router-link class="link back" :to="{ path: '/', query: { kind: item.kind } }">{{ KIND_LABEL[item.kind] }}</router-link>
      <div class="hd">
        <AppIcon :item="item" :size="phone ? 88 : 116" />
        <div class="top">
          <h1>{{ item.name }}</h1><p>{{ item.tagline }}</p>
          <div class="do"><GetButton :item="item" big /><span class="hint" :class="{ bad: view.action === 'error' }" role="status">{{ hint }}</span></div>
        </div>
      </div>

      <dl class="strip">
        <div v-for="f in facts" :key="f.k"><dt>{{ f.k }}</dt><dd>{{ f.v }}</dd></div>
      </dl>
      <p v-if="item.newer" class="note">新版 {{ item.newer.version }} 需要 ClawLego {{ item.newer.minDesktop }} 或更新。先更新桌面，再来装新版。</p>

      <div v-if="item.screenshots?.length" class="shots" tabindex="0" aria-label="截图"><img v-for="(s, n) in item.screenshots" :key="s" :src="s" :alt="`${item.name}的截图 ${n + 1}`" loading="lazy" /></div>

      <div v-if="item.points?.length || item.examples?.length" class="two">
        <section v-if="item.points?.length"><h2>它能做什么</h2><ul class="points"><li v-for="p in item.points" :key="p"><Icon icon="carbon:checkmark" width="18" aria-hidden="true" />{{ p }}</li></ul></section>
        <section v-if="item.examples?.length"><h2>可以这样跟它说</h2><ul class="talk"><li v-for="e in item.examples" :key="e">{{ e }}</li></ul></section>
      </div>

      <section v-if="item.summary && !(item.kind === 'smartfolder' && item.points?.length)"><h2>介绍</h2><p class="pre">{{ item.summary }}</p></section>
      <section v-if="item.bounds?.length"><h2>它不会做的</h2><ul class="bounds"><li v-for="b in item.bounds" :key="b">{{ b }}</li></ul></section>

      <section v-if="item.releaseNotes"><h2>新功能</h2><p class="when">版本 {{ item.version }}<template v-if="item.updated"> · {{ day(item.updated) }}</template></p><p class="pre">{{ item.releaseNotes }}</p>
        <details v-if="older.length"><summary class="link">以前的版本</summary><div v-for="h in older" :key="h.version" class="old"><p class="when">版本 {{ h.version }} · {{ day(h.date) }}</p><p class="pre">{{ h.notes }}</p></div></details></section>

      <section><h2>信息</h2><dl class="info">
        <div><dt>装到哪里</dt><dd>{{ WHERE[installScopeOf(item.kind)] }}</dd></div>
        <div v-if="item.author"><dt>开发者</dt><dd><a v-if="item.author.url" class="link" :href="item.author.url" target="_blank" rel="noreferrer">{{ item.author.name }}</a><template v-else>{{ item.author.name }}</template></dd></div>
        <div v-if="item.minDesktop"><dt>需要</dt><dd>ClawLego {{ item.minDesktop }} 或更新</dd></div>
        <div v-if="item.license"><dt>许可</dt><dd>{{ item.license }}</dd></div>
        <div v-if="item.homepage"><dt>主页</dt><dd><a class="link" :href="item.homepage" target="_blank" rel="noreferrer">{{ item.homepage }}</a></dd></div>
        <div><dt>编号</dt><dd class="mono">{{ item.id }}</dd></div>
        <div v-if="!embedded && item.downloadUrl"><dt>安装包</dt><dd><a class="link" :href="item.downloadUrl">下载</a></dd></div>
      </dl></section>

      <section v-if="more.length"><h2>更多{{ KIND_LABEL[item.kind] }}</h2><ul class="rows"><ItemRow v-for="i in more" :key="i.id" :item="i" /></ul></section>
    </article>
  </main>
  <SiteFooter />
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import AppIcon from '../components/AppIcon.vue'
import GetButton from '../components/GetButton.vue'
import ItemRow from '../components/ItemRow.vue'
import SiteFooter from '../components/SiteFooter.vue'
import SiteHeader from '../components/SiteHeader.vue'
import { embedded, items, loadCatalog, state } from '../catalog'
import { installState } from '../install'
import { CATEGORY_LABEL, KIND_LABEL, installScopeOf } from '../types'

const route = useRoute()
const phone = window.matchMedia('(max-width: 640px)').matches
const item = computed(() => items.value.find((i) => i.kind === route.params.kind && i.id === route.params.id))
const view = computed(() => (item.value ? installState(item.value) : { action: 'idle' as const, message: '', installedVersion: '' }))
const WHERE = { 'template-library': '加到「智能应用」，用它可以建多个伙伴', 'new-instance': '新建一个独立的环境，不影响现有的', instance: '装进你选的一个伙伴' }

const hint = computed(() => {
  const i = item.value
  if (!i) return ''
  if (!embedded) return '在 ClawLego 桌面的商店里打开它，点「获取」就装好了'
  if (view.value.action === 'error') return view.value.message || '没有装上，请重试'
  if (view.value.action === 'upgradable') return `已装 ${view.value.installedVersion}，可更新到 ${i.version}`
  if (view.value.action === 'installed') return i.kind === 'tpl' ? '在「智能应用」里用它新建伙伴' : ''
  return ''
})
const size = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`)
const day = (d: string) => { const [y, m, n] = d.split('-').map(Number); return n ? `${y}年${m}月${n}日` : d }
const facts = computed(() => {
  const i = item.value!
  return [
    { k: '类型', v: KIND_LABEL[i.kind] }, { k: '分类', v: CATEGORY_LABEL[i.category] || i.category }, { k: '版本', v: i.version },
    ...(i.bundleBytes ? [{ k: '大小', v: size(i.bundleBytes) }] : []), ...(i.updated ? [{ k: '更新', v: day(i.updated) }] : []),
  ]
})
const older = computed(() => (item.value?.history || []).filter((h) => h.version !== item.value?.version && h.notes))
const more = computed(() => items.value.filter((i) => i.kind === item.value?.kind && i.id !== item.value?.id).slice(0, 6))
onMounted(() => void loadCatalog())
watch(item, (i) => { if (i) document.title = `${i.name} · ClawLego 商店` }, { immediate: true })
</script>

<style scoped>
main { padding-top: 24px; padding-bottom: 24px; }
.say { padding: 72px 0; text-align: center; color: var(--ink-3); }
.back { font-size: 14px; }
.hd { display: flex; gap: 24px; align-items: center; margin-top: 16px; }
.top { min-width: 0; } h1 { font-size: 30px; line-height: 1.2; font-weight: 700; } .top > p { margin-top: 4px; font-size: 16px; color: var(--ink-3); }
.do { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 14px; margin-top: 14px; } .hint { font-size: 13px; color: var(--ink-3); } .hint.bad { color: var(--bad); }
.strip { display: flex; margin-top: 28px; border: solid var(--line); border-width: 1px 0; overflow-x: auto; }
.strip div { flex: 1 0 auto; min-width: 96px; padding: 14px 16px; text-align: center; } .strip div + div { border-left: 1px solid var(--line); }
.strip dt { font-size: 12px; color: var(--ink-3); } .strip dd { font-weight: 600; font-variant-numeric: tabular-nums; }
.note { margin-top: 18px; padding: 12px 16px; border-radius: 12px; background: var(--bg-2); color: var(--ink-2); }
.shots { display: flex; gap: 14px; margin-top: 28px; overflow-x: auto; scroll-snap-type: x proximity; } .shots img { height: 360px; border-radius: 14px; border: 1px solid var(--line); scroll-snap-align: start; }
section { margin-top: 36px; } h2 { font-size: 20px; font-weight: 700; margin-bottom: 12px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 0 48px; }
.points li { display: flex; gap: 10px; padding: 5px 0; } .points svg { flex: none; margin-top: 3px; color: var(--good); }
.talk { display: grid; justify-items: start; gap: 8px; } .talk li { padding: 9px 15px; border-radius: 18px 18px 18px 5px; background: var(--act-bg); }
.pre { white-space: pre-line; max-width: 42em; } .when { font-size: 13px; color: var(--ink-3); margin-bottom: 4px; }
.bounds li { position: relative; padding: 3px 0 3px 16px; } .bounds li::before { content: ''; position: absolute; left: 2px; top: 13px; width: 5px; height: 5px; border-radius: 50%; background: var(--ink-3); }
details { margin-top: 12px; } summary { width: max-content; } .old { margin-top: 14px; }
.info > div { display: flex; gap: 16px; padding: 10px 0; border-top: 1px solid var(--line); } .info dt { flex: 0 0 96px; color: var(--ink-3); } .info dd { min-width: 0; overflow-wrap: anywhere; } .mono { font-family: var(--mono); font-size: 13px; }
.rows { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 0 32px; }
@media (max-width: 640px) { .hd { align-items: flex-start; gap: 16px; } h1 { font-size: 23px; } .top > p { font-size: 15px; } .two, .rows { grid-template-columns: 1fr; } .shots img { height: 300px; } }
</style>
