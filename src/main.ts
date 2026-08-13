import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { vLoading } from './components/loading'
import { init_theme } from './composables/useTheme'
import './styles/theme.css'

// 挂载前同步主题,避免首屏闪烁
init_theme()

const app = createApp(App)
// 注册全局 v-loading 指令:v-loading="true" / v-loading="'加载中'"
app.directive('loading', vLoading)
app.use(router).mount('#app')
