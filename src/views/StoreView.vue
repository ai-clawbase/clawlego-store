<template>
  <SiteHeader />
  <main class="wrap">
    <p v-if="state === 'loading' && !items.length" class="say" role="status">正在打开商店…</p>
    <div v-else-if="state === 'failed' && !items.length" class="say" role="alert"><p>商店暂时打不开，请检查网络。</p><button class="link" @click="loadCatalog(true)">重试</button></div>

    <template v-else-if="q">
      <h1>“{{ q }}”</h1>
      <ul v-if="found.length" class="rows"><ItemRow v-for="i in found" :key="i.id" :item="i" /></ul>
      <p v-else class="say">没有找到。换个词试试，比如“记账”“行程”。</p>
    </template>

    <template v-else-if="only">
      <h1>{{ only.title }}</h1><p class="line">{{ only.line }}</p>
      <ul class="rows"><ItemRow v-for="i in shelfOf(only.kind)" :key="i.id" :item="i" /></ul>
    </template>

    <template v-else>
      <h1 v-if="!embedded">精选</h1>
      <div v-if="featured.length" class="feats" :class="`n${featured.length}`">
        <router-link v-for="i in featured" :key="i.id" class="feat" :to="`/item/${i.kind}/${i.id}`" :style="{ '--c': i.accent }">
          <span class="kick">{{ i.feature?.kicker || KIND_LABEL[i.kind] }}</span>
          <h2>{{ i.feature?.title || i.name }}</h2>
          <p>{{ i.feature?.text || i.tagline }}</p>
          <span v-if="i.examples?.length" class="talk" aria-hidden="true"><q v-for="e in i.examples.slice(0, 2)" :key="e">{{ e }}</q></span>
          <span class="who"><AppIcon :item="i" :size="40" /><span><b>{{ i.name }}</b><span>{{ i.tagline }}</span></span><GetButton :item="i" /></span>
        </router-link>
      </div>
      <section v-for="s in shelves" :key="s.kind">
        <div class="head"><h2>{{ s.title }}</h2><p class="line">{{ s.line }}</p></div>
        <ul class="rows"><ItemRow v-for="i in shelfOf(s.kind)" :key="i.id" :item="i" /></ul>
      </section>
    </template>
  </main>
  <SiteFooter />
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import GetButton from '../components/GetButton.vue'
import ItemRow from '../components/ItemRow.vue'
import SiteFooter from '../components/SiteFooter.vue'
import SiteHeader from '../components/SiteHeader.vue'
import { SHELVES, embedded, items, loadCatalog, search, shelfOf, state } from '../catalog'
import { KIND_LABEL } from '../types'

const route = useRoute()
const q = computed(() => String(route.query.q || '').trim())
const found = computed(() => search(q.value))
// 早先的桌面用 kind=smartspace / category=smartspace 直达智能文件夹
const only = computed(() => {
  const k = route.query.kind === 'smartspace' || route.query.category === 'smartspace' ? 'smartfolder' : route.query.kind
  return SHELVES.find((s) => s.kind === k)
})
const featured = computed(() => items.value.filter((i) => i.feature).slice(0, 3))
const shelves = computed(() => SHELVES.filter((s) => shelfOf(s.kind).length))
onMounted(() => { document.title = 'ClawLego 商店'; void loadCatalog() })
</script>

<style scoped>
main { padding-top: 32px; padding-bottom: 24px; }
h1 { font-size: 32px; line-height: 1.2; font-weight: 700; letter-spacing: -.01em; margin-bottom: 20px; }
h1 + .line { margin: -14px 0 20px; }
.line { color: var(--ink-3); }
.say { padding: 72px 0; text-align: center; color: var(--ink-3); }
section { margin-top: 44px; }
.head { margin-bottom: 12px; } .head h2 { font-size: 22px; font-weight: 700; }
.rows { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 0 32px; }

.feats { display: grid; gap: 20px; grid-template-columns: 1fr 1fr; }
.feats.n1 { grid-template-columns: 1fr; }
.feats.n3 .feat:first-child { grid-column: 1 / -1; }
.feat { display: flex; flex-direction: column; min-width: 0; border-radius: 20px; overflow: hidden; color: #fff; background: linear-gradient(160deg, color-mix(in srgb, var(--c) 74%, #000), color-mix(in srgb, var(--c) 46%, #000)); transition: transform .2s; }
.feat:hover { transform: scale(1.006); }
.feat > .kick, .feat > h2, .feat > p, .talk { margin-left: 24px; margin-right: 24px; }
.kick { margin-top: 22px; font-size: 13px; font-weight: 600; opacity: .86; }
.feat h2 { margin-top: 4px; font-size: 26px; line-height: 1.25; font-weight: 700; }
.feat p { margin-top: 8px; max-width: 34em; opacity: .92; }
.talk { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 20px; margin-bottom: 24px; }
.talk q { quotes: none; padding: 7px 13px; border-radius: 16px 16px 4px 16px; background: rgb(255 255 255 / .17); font-size: 14px; }
.who { margin-top: auto; display: flex; align-items: center; gap: 12px; padding: 14px 24px; background: rgb(0 0 0 / .2); }
.who > span:nth-child(2) { flex: 1; min-width: 0; display: grid; font-size: 13px; } .who b { font-size: 14px; font-weight: 600; }
.who > span:nth-child(2) > span { opacity: .84; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.who :deep(.get) { background: rgb(255 255 255 / .94); color: #1d1d1f; } .who :deep(.get:disabled) { background: rgb(255 255 255 / .16); color: #fff; }
@media (max-width: 760px) { main { padding-top: 22px; } h1 { font-size: 28px; } .feats { grid-template-columns: 1fr; gap: 16px; } .feat h2 { font-size: 23px; } .rows { grid-template-columns: 1fr; } }
</style>
