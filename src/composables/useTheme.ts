import { ref, watch } from 'vue'

// 主题类型与存储键
type Theme = 'dark' | 'light'
const STORAGE_KEY = 'kai-ui-theme'

const current_theme = ref<Theme>('dark')

// 读取已持久化的主题:localStorage > 系统偏好 > 默认深色
const resolve_initial_theme = (): Theme => {
  const saved = localStorage.getItem(STORAGE_KEY) as Theme | null
  if (saved === 'dark' || saved === 'light') return saved
  // 跟随系统配色偏好
  if (window.matchMedia?.('(prefers-color-scheme: light)').matches) return 'light'
  return 'dark'
}

// 把主题写入 <html data-theme> 属性,触发 CSS 变量切换
const apply_theme = (theme: Theme) => {
  document.documentElement.setAttribute('data-theme', theme)
}

// 初始化:必须在应用挂载前调用一次,避免首屏闪烁(FOUC)
export const init_theme = () => {
  current_theme.value = resolve_initial_theme()
  apply_theme(current_theme.value)
}

// 切换深/浅主题
export const toggle_theme = () => {
  current_theme.value = current_theme.value === 'dark' ? 'light' : 'dark'
}

// 主题变化时同步 DOM 与 localStorage
watch(current_theme, (theme) => {
  apply_theme(theme)
  localStorage.setItem(STORAGE_KEY, theme)
})

export const useTheme = () => ({
  current_theme,
  toggle_theme
})
