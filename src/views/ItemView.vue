<template>
  <div class="page">
    <SiteHeader />

    <main class="wrap">
      <router-link to="/" class="back">
        <Icon icon="material-symbols:arrow-back" width="16" /> 返回商店
      </router-link>

      <p v-if="loading" class="state">正在加载…</p>
      <p v-else-if="error" class="state err">{{ error }}</p>

      <template v-else-if="item">
        <header class="head">
          <span class="icon" :style="{ background: tint, color: item.accent }">
            <Icon :icon="item.icon || 'material-symbols:deployed-code-outline'" width="36" />
          </span>
          <div class="head-text">
            <div class="head-badges">
              <span class="kind" :class="`kind-${item.kind}`">{{ kindLabel }}</span>
              <span v-if="item.source === 'reference'" class="src-tag">
                <Icon icon="material-symbols:link" width="13" /> GitHub 外部源
              </span>
              <span class="ver mono">v{{ item.version }}</span>
            </div>
            <h1>{{ item.name }}</h1>
            <p class="tagline">{{ item.tagline }}</p>
          </div>
        </header>

        <div class="meta">
          <span v-if="item.author">
            <Icon icon="material-symbols:person-outline" width="15" />
            <a v-if="item.author.url" :href="item.author.url" target="_blank" rel="noreferrer">{{ item.author.name }}</a>
            <template v-else>{{ item.author.name }}</template>
          </span>
          <span><Icon icon="material-symbols:balance" width="15" />{{ item.license || '—' }}</span>
          <span><Icon icon="material-symbols:category-outline" width="15" />{{ categoryLabel }}</span>
          <span v-if="item.updated"><Icon icon="material-symbols:update" width="15" />{{ item.updated }}</span>
        </div>

        <div class="layout">
          <div class="col-main">
            <section v-if="item.summary" class="block">
              <h2>简介</h2>
              <p class="summary">{{ item.summary }}</p>
            </section>

            <section v-if="item.kind === 'clawapp' && item.app" class="block">
              <h2>轻应用能力</h2>
              <div class="app-contract">
                <span><b>形态</b>{{ appTargetLabel }}</span>
                <span><b>应用 ID</b><code>{{ item.app.name }}</code></span>
                <span><b>对外入口</b>{{ item.app.public ? '支持（由安装者开启/关闭）' : '默认关闭' }}</span>
                <span><b>公开动作</b>{{ item.app.actions?.length ? item.app.actions.join('、') : '无' }}</span>
              </div>
            </section>

            <section v-if="contentBits.length" class="block">
              <h2>包含的智能资产</h2>
              <div class="assets">
                <div v-for="b in contentBits" :key="b.key" class="asset">
                  <strong>{{ b.n }}</strong>
                  <span>{{ b.label }}</span>
                </div>
              </div>
            </section>

            <section v-if="item.tags.length" class="block">
              <h2>标签</h2>
              <div class="tags">
                <span v-for="t in item.tags" :key="t" class="tag">{{ t }}</span>
              </div>
            </section>
          </div>

          <aside class="col-side">
            <!-- Embedded in the desktop App: real one-click install via host. -->
            <div v-if="embedded" class="install">
              <h3><Icon icon="material-symbols:download" width="18" /> 一键安装</h3>
              <p class="install-lead">{{ installLead }}</p>
              <pre v-if="scope === 'instance' && targetPath" class="codeblock">{{ targetPath }}</pre>
              <button
                class="btn btn-primary install-btn"
                :class="`is-${installAction}`"
                :disabled="installAction === 'installing' || installAction === 'installed'"
                @click="onInstall"
              >
                <Icon
                  v-if="installAction === 'installed'"
                  icon="material-symbols:check-circle"
                  width="18"
                />
                <Icon
                  v-else-if="installAction === 'installing'"
                  icon="material-symbols:progress-activity"
                  width="17"
                  class="spin"
                />
                <Icon
                  v-else-if="installAction === 'upgradable'"
                  icon="material-symbols:arrow-circle-up"
                  width="18"
                />
                <Icon
                  v-else-if="installAction === 'error'"
                  icon="material-symbols:refresh"
                  width="17"
                />
                {{ installLabel }}
              </button>
              <p v-if="installAction === 'error' && view.message" class="install-foot err">
                {{ view.message }}
              </p>
              <p v-else-if="installAction === 'upgradable'" class="install-foot">{{ upgradeFoot }}</p>
              <p v-else class="install-foot">{{ installFoot }}</p>
            </div>

            <!-- Plain browser, hosted: manual download fallback. -->
            <div v-else-if="item.source === 'hosted'" class="install">
              <h3><Icon icon="material-symbols:download" width="18" /> 一键安装</h3>
              <p class="install-lead">
                {{ browserInstallLead }}
              </p>
              <pre v-if="scope === 'instance' && targetPath" class="codeblock">{{ targetPath }}</pre>
              <a v-if="item.downloadUrl" class="btn btn-primary install-btn" :href="item.downloadUrl" :download="filename">
                下载 {{ filename }}
                <span v-if="sizeText" class="size">{{ sizeText }}</span>
              </a>
              <p class="install-foot">手动下载用于查看内容；一键安装请在 ClawLego 桌面 App 内完成。</p>
            </div>

            <!-- Plain browser, reference. -->
            <div v-else class="install">
              <h3><Icon icon="material-symbols:link" width="18" /> 开源引用</h3>
              <p class="install-lead">
                本条目不在商店托管源文件。ClawLego 安装时从上游仓库拉取：
              </p>
              <pre v-if="cloneCmd" class="codeblock">{{ cloneCmd }}</pre>
              <a v-if="item.homepage" class="btn btn-primary install-btn" :href="item.homepage" target="_blank" rel="noreferrer">
                打开上游仓库
              </a>
              <p v-if="item.install?.target" class="install-foot">
                落地路径：<code>{{ targetPath }}</code>
              </p>
            </div>
          </aside>
        </div>
      </template>
    </main>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import SiteHeader from '../components/SiteHeader.vue'
import SiteFooter from '../components/SiteFooter.vue'
import type { StoreItem } from '../types'
import { KIND_LABEL, CATEGORY_LABEL, ASSET_LABEL, installScopeOf } from '../types'
import { canInstall, installState, requestInstall, type InstallView } from '../install'
import { fetchLatestResources, withLatestResource } from '../services/updateService'

const route = useRoute()
const embedded = canInstall()
const item = ref<StoreItem | null>(null)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  item.value = null
  const { kind, id } = route.params
  try {
    const res = await fetch(`/store/${kind}/${id}/clawasset.json`, { cache: 'no-cache' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const loaded = (await res.json()) as StoreItem
    // 关联更新服务里的最新版（与列表页同源），发新版后无需重建商店。
    const latest = await fetchLatestResources()
    item.value = withLatestResource(loaded, latest)
  } catch (e) {
    error.value = '无法加载该条目：' + (e instanceof Error ? e.message : String(e))
  } finally {
    loading.value = false
  }
}

watch(() => route.fullPath, load, { immediate: true })

const tint = computed(() => (item.value?.accent ?? '#4F5BFF') + '1F')
const kindLabel = computed(() => (item.value ? KIND_LABEL[item.value.kind] : ''))
const categoryLabel = computed(() =>
  item.value ? CATEGORY_LABEL[item.value.category] || item.value.category : '',
)
const appTargetLabel = computed(() => {
  if (item.value?.app?.target === 'mobile') return '手机版'
  if (item.value?.app?.target === 'responsive') return '手机版 · Web版'
  return 'Web版'
})

const contentBits = computed(() => {
  const c = item.value?.contents
  if (!c) return []
  return Object.entries(c)
    .filter(([, n]) => n > 0)
    .map(([key, n]) => ({ key, n, label: ASSET_LABEL[key] || key }))
})

const targetPath = computed(() => {
  const t = item.value?.install?.target
  if (!t || !item.value) return ''
  return t.replace('{id}', item.value.id)
})

const cloneCmd = computed(() => {
  const ins = item.value?.install
  if (!ins?.url) return ''
  const r = ins.ref ? `  # ref: ${ins.ref}` : ''
  return `git clone ${ins.url}${r}`
})

const sizeText = computed(() => {
  const b = item.value?.bundleBytes
  if (!b) return ''
  return b < 1024 ? `${b} B` : `${(b / 1024).toFixed(1)} KB`
})

const filename = computed(() => {
  return item.value?.install?.artifact || 'bundle.tgz'
})

const view = computed<InstallView>(() =>
  item.value ? installState(item.value) : { action: 'idle' },
)
const installAction = computed(() => view.value.action)
const scope = computed(() => item.value ? installScopeOf(item.value.kind) : 'instance')

const installLead = computed(() => {
  if (installAction.value === 'upgradable') {
    if (scope.value === 'template-library') {
      return `已添加应用模板 v${view.value.installedVersion}，可升级到 v${item.value?.version}。`
    }
    if (scope.value === 'new-instance') {
      return `已用 v${view.value.installedVersion} 创建过实例，可使用 v${item.value?.version} 再创建一个新实例。`
    }
    if (item.value?.kind === 'clawapp') {
      return `当前实例已安装 v${view.value.installedVersion}，可原子升级到 v${item.value?.version}（应用数据保留）：`
    }
    return `当前实例已安装 v${view.value.installedVersion}，可升级到 v${item.value?.version}：`
  }
  if (scope.value === 'template-library') {
    return '添加到 ClawLego 的「智能应用」后，可创建多份独立的应用伙伴。'
  }
  if (scope.value === 'new-instance') {
    return '安装后会自动创建一个全新的 ClawLego 实例：'
  }
  if (item.value?.kind === 'clawapp') {
    return '安装后会立即出现在当前实例的“轻应用”列表：'
  }
  return item.value?.source === 'reference'
    ? 'ClawLego 会从上游仓库拉取本条目到当前实例：'
    : '源文件会解压进当前实例的文件树：'
})

const installLabel = computed(() => {
  switch (installAction.value) {
    case 'installing':
      return scope.value === 'new-instance' ? '正在创建实例…' : scope.value === 'template-library' ? '添加中…' : '安装中…'
    case 'installed':
      return scope.value === 'new-instance' ? '已创建新实例' : scope.value === 'template-library' ? '已添加' : '已安装'
    case 'upgradable':
      return scope.value === 'new-instance' ? `用 v${item.value?.version} 创建新实例` : scope.value === 'template-library' ? '升级' : `升级到 v${item.value?.version}`
    case 'error':
      return scope.value === 'new-instance' ? '创建失败 · 重试' : scope.value === 'template-library' ? '添加失败 · 重试' : '安装失败 · 重试'
    default:
      return scope.value === 'new-instance' ? '安装并创建新实例' : scope.value === 'template-library' ? '添加' : '安装到当前实例'
  }
})

const installFoot = computed(() => {
  if (scope.value === 'new-instance') return '创建独立实例，不会修改当前实例。'
  if (scope.value === 'template-library') return '添加后，在「智能应用」中选择「创建」或「再建一个」。'
  if (item.value?.kind === 'clawapp') return '校验 .clawapp 后装入当前实例，完成即可打开。'
  return '直接装入当前实例，无需离开本页。'
})

const upgradeFoot = computed(() => {
  if (scope.value === 'new-instance') return '新版本会创建另一个独立实例，已有实例不受影响。'
  if (scope.value === 'template-library') return '升级只更新应用模板，已创建的智能应用伙伴保持原版本。'
  if (item.value?.kind === 'clawapp') return '升级会迁移并校验暂存数据，成功后原子切换；失败保持旧版本。'
  return '升级会用新版本覆盖当前实例里的同名文件。'
})

const browserInstallLead = computed(() => {
  if (scope.value === 'new-instance') return '请在 ClawLego 桌面 App 中安装；完成后会自动创建一个新实例。'
  if (scope.value === 'template-library') return '请在 ClawLego 桌面端添加，完成后可在「智能应用」中创建伙伴。'
  if (item.value?.kind === 'clawapp') return '可下载 .clawapp 分发包；在 ClawLego 桌面 App 内可一键安装并打开。'
  return '在 ClawLego 桌面 App 的“商店”里打开本条目，即可一键安装到当前实例。'
})

function onInstall() {
  if (item.value) requestInstall(item.value)
}
</script>

<style scoped>
.back {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 32px;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-3);
}
.back:hover { color: var(--primary); }

.state { margin-top: 60px; text-align: center; color: var(--ink-3); }
.state.err { color: #DC2626; }

.head {
  display: flex;
  gap: 22px;
  margin-top: 26px;
}
.icon {
  display: grid;
  place-items: center;
  width: 76px;
  height: 76px;
  border-radius: 20px;
  flex-shrink: 0;
}
.head-badges {
  display: flex;
  align-items: center;
  gap: 10px;
}
.kind {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
}
.kind-tpl { background: var(--primary-soft); color: var(--primary-ink); }
.kind-mod { background: var(--mint-soft); color: #0B7355; }
.kind-brick { background: #FCE7F3; color: #BE185D; }
.kind-prompt { background: #FCE7F3; color: #BE185D; }
.kind-skill { background: #EDE9FE; color: #6D28D9; }
.kind-smartfolder { background: #E0EAFF; color: #3538CD; }
.kind-projtpl { background: #FEF0C7; color: #B54708; }
.kind-clawapp { background: #EDE9FE; color: #6D28D9; }
.src-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
}
.ver { font-size: 12.5px; color: var(--ink-4); }
.head-text h1 {
  margin-top: 10px;
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -0.022em;
}
.tagline {
  margin-top: 8px;
  font-size: 16px;
  color: var(--ink-2);
}
.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--line);
  font-size: 13.5px;
  color: var(--ink-3);
}
.meta span { display: inline-flex; align-items: center; gap: 5px; }
.meta a:hover { color: var(--primary); }

.layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 40px;
  margin-top: 32px;
}
.block { margin-bottom: 34px; }
.block h2 {
  font-size: 15px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 14px;
}
.summary {
  font-size: 15.5px;
  line-height: 1.72;
  color: var(--ink-2);
}
.app-contract {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px;
}
.app-contract span {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 13px 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  color: var(--ink-2);
  font-size: 13.5px;
}
.app-contract b { color: var(--ink-4); font-size: 11.5px; }
.assets {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  gap: 10px;
}
.asset {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--bg);
}
.asset strong {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.asset span { font-size: 12.5px; color: var(--ink-3); }
.tags { display: flex; flex-wrap: wrap; gap: 8px; }
.tag {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-2);
  background: var(--bg-2);
  border: 1px solid var(--line);
  border-radius: 7px;
  padding: 4px 10px;
}

.col-side { align-self: start; position: sticky; top: 88px; }
.install {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--bg-3);
  padding: 22px;
}
.install h3 {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 700;
}
.install-lead {
  margin-top: 10px;
  font-size: 13px;
  color: var(--ink-3);
  line-height: 1.6;
}
.install .codeblock {
  margin-top: 12px;
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-all;
}
.install-btn {
  width: 100%;
  margin-top: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.install-btn .size {
  font-weight: 500;
  opacity: 0.7;
  font-size: 12.5px;
}
.install-btn.is-installed {
  background: var(--mint, #10b981);
  border-color: transparent;
}
.install-btn.is-installed:disabled {
  opacity: 1;
}
.install-btn.is-upgradable {
  background: #F59E0B;
  border-color: transparent;
}
.install-btn .spin {
  animation: install-spin 0.8s linear infinite;
}
@keyframes install-spin {
  to {
    transform: rotate(360deg);
  }
}
.install-foot.err {
  color: #dc2626;
}
.install-foot {
  margin-top: 12px;
  font-size: 12px;
  color: var(--ink-4);
  line-height: 1.55;
}
.install-foot code {
  font-size: 11.5px;
  background: var(--bg-2);
  padding: 1px 5px;
  border-radius: 5px;
}
@media (max-width: 820px) {
  .layout { grid-template-columns: 1fr; gap: 8px; }
  .col-side { position: static; }
  .head-text h1 { font-size: 27px; }
}
</style>
