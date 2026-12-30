/**
 * 目录。`/store/index.json` 由 Worker 按插件目录（clawlego-update）实时给出，见 worker/index.ts。
 *
 * 每个版本可以要求最低桌面版本，所以要说清自己是谁：
 *   - 网站：desktop=latest，看到最新版，并标出它要求的桌面版本；
 *   - 桌面里的商店：宿主在网址上带 ?desktop=0.1.117，只看到装得上的；
 *   - 早先的桌面不带这个参数：什么都不传，得到对任何桌面都能用的版本。
 */
import { ref } from 'vue'
import { isEmbedded } from './embed'
import type { ItemKind, StoreIndex, StoreItem } from './types'

const hostDesktop = new URLSearchParams(window.location.search).get('desktop') || ''
export const embedded = isEmbedded()

export const items = ref<StoreItem[]>([])
export const state = ref<'loading' | 'ready' | 'failed'>('loading')

let asked: Promise<void> | null = null
export function loadCatalog(again = false): Promise<void> {
  if (asked && !again) return asked
  state.value = 'loading'
  const desktop = embedded ? hostDesktop : 'latest'
  asked = (async () => {
    try {
      const res = await fetch('/store/index.json' + (desktop ? `?desktop=${encodeURIComponent(desktop)}` : ''), { cache: 'no-cache' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      items.value = ((await res.json()) as StoreIndex).items
      state.value = 'ready'
    } catch {
      state.value = 'failed'
    }
  })()
  return asked
}

/** 商店里摆出来的几类。其余的（组件、技能、轻应用）有直达页面，但不列。 */
export const SHELVES: { kind: ItemKind; title: string; line: string }[] = [
  { kind: 'tpl', title: '智能应用', line: '有自己的界面和数据，一个应用可以建多份' },
  { kind: 'smartfolder', title: '智能文件夹', line: '装进一个伙伴，跟它说一句就能记、能查' },
  { kind: 'pkg', title: '整套环境', line: '安装后会新建一个独立的环境' },
]
export const shelfOf = (kind: ItemKind) => items.value.filter((i) => i.kind === kind)

export function search(q: string): StoreItem[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = items.value.filter((i) => SHELVES.some((s) => s.kind === i.kind))
  const text = (i: StoreItem) => [i.name, i.tagline, i.summary, ...(i.tags || []), ...(i.points || []), ...(i.examples || [])].join(' ').toLowerCase()
  const inName = (i: StoreItem) => (words.every((w) => i.name.toLowerCase().includes(w)) ? 0 : 1)
  return shown.filter((i) => { const t = text(i); return words.every((w) => t.includes(w)) }).sort((a, b) => inName(a) - inName(b))
}
