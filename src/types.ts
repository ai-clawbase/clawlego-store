// Asset kinds — from atomic "bricks" to integrated "packages".
// `source` ('hosted' | 'reference') is orthogonal and is not a kind.
//
// Beyond the four-tier granularity ladder we surface two purpose-typed
// catalogs that users browse by name rather than by granularity:
//   - `smartfolder` —— 智能文件夹 (a SmartSpace kind pack: drops a
//     system/smartspace/kinds/<kind>/ tree into the workspace). NB: the store
//     item kind is `smartfolder` (user-facing 文件夹), distinct from the
//     internal `smartspace` kind namespace — the host's install records and the
//     install-status bridge key on `smartfolder` (see handlers_store.go).
//   - `projtpl`      —— 项目模板 (declarative behavior templates: goals /
//     workflows / research scaffolds under business/).
//   - `clawapp`      —— 独立轻应用（.clawapp，不是 SmartFolder kind）。
export type ItemKind = 'brick' | 'mod' | 'tpl' | 'pkg' | 'smartfolder' | 'projtpl' | 'clawapp'

export type InstallScope = 'instance' | 'template-library' | 'new-instance'

export function installScopeOf(kind: ItemKind): InstallScope {
  if (kind === 'tpl') return 'template-library'
  if (kind === 'pkg') return 'new-instance'
  return 'instance'
}

export interface ItemAuthor {
  name: string
  url?: string
}

export interface InstallSpec {
  type?: string
  artifact?: string
  url?: string
  ref?: string
  subdir?: string
  target?: string
}

export interface StoreItem {
  id: string
  kind: ItemKind
  source: 'hosted' | 'reference'
  name: string
  tagline: string
  summary: string
  version: string
  category: string
  tags: string[]
  icon: string
  accent: string
  author: ItemAuthor | null
  license: string
  contents: Record<string, number> | null
  updated: string
  detailUrl: string
  downloadUrl: string | null
  bundleBytes: number | null
  homepage: string | null
  install: InstallSpec | null
  /** 它能做什么 / 可以这样对它说 / 它不会做的 */
  points?: string[]
  examples?: string[]
  bounds?: string[]
  screenshots?: string[]
  /** 首页推荐 */
  feature?: { kicker?: string; title?: string; text?: string } | null
  sort?: number
  /** 这个版本要求的最低桌面版本，空 = 都可以 */
  minDesktop?: string
  releaseNotes?: string
  history?: { version: string; date: string; notes: string }[]
  /** 有更新的版本，但这台桌面还装不了 */
  newer?: { version: string; minDesktop: string }
  app?: {
    name: string
    target: 'mobile' | 'web' | 'responsive'
    public?: boolean
    actions?: string[]
    requires?: { connectors?: string[]; engines?: string[] }
    screenshots?: string[]
  } | null
}

export interface StoreIndex {
  schema: string
  generatedAt: string
  site: string
  count: number
  kinds: Record<string, string>
  items: StoreItem[]
}

export const KIND_LABEL: Record<ItemKind, string> = {
  brick: '技能',
  mod: '组件',
  tpl: '智能应用',
  pkg: '整套环境',
  smartfolder: '智能文件夹',
  projtpl: '项目模板',
  clawapp: '轻应用',
}

export const CATEGORY_LABEL: Record<string, string> = {
  design: '创作',
  life: '生活',
  engineering: '工程',
  service: '工作',
  general: '通用',
}
