/**
 * store.clawlego.com。页面和安装包是静态文件；只有目录 `/store/index.json` 走这里：
 * 由插件目录（clawlego-update 的 GET /plugins，控制台「ClawLego 平台官网 ▸ 商店」里管理）
 * 实时给出，所以上架、下架、改介绍都不用重新部署。
 *
 * 目录读不到或还是空的，就给构建时的那一份：商店不会因为另一个服务而打不开。
 */
interface Fetcher { fetch(input: Request | string, init?: RequestInit): Promise<Response> }
interface Env { ASSETS: Fetcher; UPDATE: Fetcher }

const HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'access-control-allow-origin': '*',
  'cache-control': 'public, max-age=60',
}
const VERSION = /^(latest|\d{1,6}(\.\d{1,6}){1,3})$/

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname !== '/store/index.json' || (request.method !== 'GET' && request.method !== 'HEAD')) return env.ASSETS.fetch(request)
    const desktop = url.searchParams.get('desktop') || ''
    try {
      const res = await env.UPDATE.fetch('https://update.clawlego.com/plugins' + (VERSION.test(desktop) ? `?desktop=${desktop}` : ''), { signal: AbortSignal.timeout(4000) })
      if (res.ok) {
        const text = await res.text()
        if ((JSON.parse(text) as { count?: number }).count) return new Response(request.method === 'HEAD' ? null : text, { headers: HEADERS })
      }
    } catch (err) {
      console.error('plugin catalog unavailable, serving the built one:', err)
    }
    return env.ASSETS.fetch(new Request(new URL('/store/index.json', url), { method: request.method }))
  },
}
