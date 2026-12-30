import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import { installEmbedBridge } from './embed'
import { initInstallBridge } from './install'
import { addCollection } from '@iconify/vue'
import { isEmbedded } from './embed'
import icons from './icons.gen.json'
import './styles.css'

for (const set of icons) addCollection(set as unknown as Parameters<typeof addCollection>[0])
// 桌面窗口里只有浅色
if (isEmbedded()) document.documentElement.dataset.embedded = ''
installEmbedBridge()
initInstallBridge()

createApp(App).use(router).mount('#app')
