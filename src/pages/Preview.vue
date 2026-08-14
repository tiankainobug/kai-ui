<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import Menu from '@/components/Menu.vue'
import type { MenuItem } from '@/components/MenuNode.vue'

// 菜单折叠状态
const is_menu_collapsed = ref(false)

// 左侧组件菜单(新增组件时在此追加一项即可)
const raw_items = [
  { path: '/preview/button', label: '按钮', en: 'Button' },
  { path: '/preview/input', label: '输入框', en: 'Input' },
  { path: '/preview/scrollbar', label: '滚动条', en: 'Scrollbar' },
  { path: '/preview/checkbox', label: '多选框', en: 'Checkbox' },
  { path: '/preview/radio', label: '单选框', en: 'Radio' },
  { path: '/preview/date-picker', label: '日期选择器', en: 'DatePicker' },
  { path: '/preview/date-time-picker', label: '日期时间选择器', en: 'DateTimePicker' },
  { path: '/preview/switch', label: '开关', en: 'Switch' },
  { path: '/preview/select', label: '下拉选择', en: 'Select' },
  { path: '/preview/slider', label: '滑块', en: 'Slider' },
  { path: '/preview/progress', label: '进度条', en: 'Progress' },
  { path: '/preview/tag', label: '标签', en: 'Tag' },
  { path: '/preview/badge', label: '徽标', en: 'Badge' },
  { path: '/preview/tooltip', label: '文字提示', en: 'Tooltip' },
  { path: '/preview/modal', label: '对话框', en: 'Modal' },
  { path: '/preview/message', label: '消息提示', en: 'Message' },
  { path: '/preview/tabs', label: '标签页', en: 'Tabs' },
  { path: '/preview/drawer', label: '抽屉', en: 'Drawer' },
  { path: '/preview/popover', label: '气泡卡片', en: 'Popover' },
  { path: '/preview/card', label: '卡片', en: 'Card' },
  { path: '/preview/alert', label: '警告提示', en: 'Alert' },
  { path: '/preview/collapse', label: '折叠面板', en: 'Collapse' },
  { path: '/preview/loading', label: '加载', en: 'Loading' },
  { path: '/preview/empty', label: '空状态', en: 'Empty' },
  { path: '/preview/skeleton', label: '骨架屏', en: 'Skeleton' },
  { path: '/preview/avatar', label: '头像', en: 'Avatar' },
  { path: '/preview/rate', label: '评分', en: 'Rate' },
  { path: '/preview/pagination', label: '分页', en: 'Pagination' },
  { path: '/preview/steps', label: '步骤条', en: 'Steps' },
  { path: '/preview/breadcrumb', label: '面包屑', en: 'Breadcrumb' },
  { path: '/preview/menu', label: '导航菜单', en: 'Menu' },
  { path: '/preview/form', label: '表单', en: 'Form' },
  { path: '/preview/table', label: '数据表格', en: 'Table' },
  { path: '/preview/divider', label: '分割线', en: 'Divider' },
  { path: '/preview/statistic', label: '统计数值', en: 'Statistic' },
  { path: '/preview/notification', label: '通知', en: 'Notification' },
  { path: '/preview/carousel', label: '轮播', en: 'Carousel' },
  { path: '/preview/timeline', label: '时间线', en: 'Timeline' },
  { path: '/preview/result', label: '结果页', en: 'Result' },
  { path: '/preview/segmented', label: '分段控制器', en: 'Segmented' }
]
// 转为 Menu 所需的 MenuItem 格式:key 用 path 保证唯一
const menu_items: MenuItem[] = raw_items.map(i => ({ key: i.path, ...i }))

const menu_list_ref = ref<HTMLElement>()
const route = useRoute()

// 路由切换后把当前选中菜单项滚入视野,避免菜单内部滚动后选中项停在可视区外(刷新/直链进入同样生效)
watch(
  () => route.path,
  async () => {
    await nextTick()
    menu_list_ref.value
      ?.querySelector('.is-active')
      ?.scrollIntoView({ block: 'nearest' })
  },
  { immediate: true }
)
</script>

<template>
  <div class="preview-layout">
    <!-- 左侧组件菜单:Menu 组件 router 模式,选中态由路由驱动 -->
    <aside class="preview-menu" ref="menu_list_ref">
      <Menu
        :items="menu_items"
        router
        title="// 组件 COMPONENTS"
        color="cyan"
        v-model:collapsed="is_menu_collapsed"
      />
    </aside>

    <!-- 右侧内容区:子路由出口 -->
    <div class="preview-content">
      <RouterView />
    </div>
  </div>
</template>

<style scoped>
.preview-layout {
  display: flex;
  gap: var(--space-lg);
  align-items: flex-start;
}

/* ---- 左侧菜单:sticky 定位容器,内部 Menu 自带面板样式 ---- */
.preview-menu {
  position: sticky;
  /* 吸附点=header 高度 + .kp-main 的 padding-top,与菜单初始文档位置一致,
     页面一滚即吸附,避免 sticky 激活前的跟随位移 */
  top: calc(var(--header-height) + var(--space-xl));
  width: 220px;
  flex-shrink: 0;
  /* 菜单最大高度=视口-header 高度-.kp-main 上下 padding。
     底部留白须用 --space-xl(=.kp-main 的 padding-bottom):滚到页底时 sticky 容器
     (.preview-layout)下沿距视口底恰好 --space-xl,菜单下沿对齐它才不会被顶起;
     若留白小于该值,容器先于视口底结束,菜单被向上顶出吸附位(到底部"往上动一下") */
  max-height: calc(100vh - var(--header-height) - var(--space-xl) - var(--space-xl));
  display: flex;
  flex-direction: column;
}

/* 菜单项区滚动:穿透 Menu 内部,header 固定 + 列表滚动 */
.preview-menu :deep(.kp-menu) {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto; /* 内容少时按自然高度,内容多时随容器 max-height 收缩 */
  min-height: 0; /* 允许收缩到小于内容,把受限高度传递给内部 list 触发滚动 */
}
.preview-menu :deep(.kp-menu__list) {
  flex: 1;
  min-height: 0; /* 配合 flex 子项,让 overflow 在固定高度容器内生效 */
  overflow-y: auto;
  overscroll-behavior: none; /* 菜单滚到顶/底立即停止,不回弹、也不带动外层滚动 */
  scrollbar-width: thin;
  scrollbar-color: var(--cyan-fill-strong) transparent;
}
.preview-menu :deep(.kp-menu__list)::-webkit-scrollbar { width: 6px; }
.preview-menu :deep(.kp-menu__list)::-webkit-scrollbar-track { background: transparent; }
.preview-menu :deep(.kp-menu__list)::-webkit-scrollbar-thumb {
  background: var(--cyan-fill-strong);
  border-radius: 3px;
}
.preview-menu :deep(.kp-menu__list)::-webkit-scrollbar-thumb:hover {
  background: var(--cyan-half);
}

/* ---- 右侧内容 ---- */
.preview-content {
  flex: 1;
  min-width: 0;
}

/* ---- 窄屏:菜单转顶部横向条 ---- */
@media (max-width: 768px) {
  .preview-layout {
    flex-direction: column;
  }
  .preview-menu {
    position: static;
    width: 100%;
    max-height: none;
  }
  .preview-menu :deep(.kp-menu__list) {
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden;
    gap: var(--space-sm);
  }
  .preview-menu :deep(.kp-menu__list) > .kp-menu-node {
    flex-shrink: 0;
  }
  .preview-menu :deep(.kp-menu__list) > .kp-menu-node > .kp-menu__item {
    white-space: nowrap;
  }
}
</style>
