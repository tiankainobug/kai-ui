<script setup lang="ts">
import { ref, computed, provide } from 'vue'
import MenuNode, { type MenuItem } from './MenuNode.vue'

// 赛博朋克导航菜单:数据驱动、水平/垂直、子菜单折叠、路由模式、折叠侧栏
interface Props {
  items?: MenuItem[]
  mode?: 'horizontal' | 'vertical'
  active?: string
  router?: boolean
  uniqueOpened?: boolean
  color?: 'cyan' | 'magenta' | 'green' | 'yellow'
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  mode: 'vertical',
  active: '',
  router: false,
  uniqueOpened: false,
  color: 'cyan',
  title: ''
})

const emit = defineEmits<{
  'update:active': [key: string]
  select: [item: MenuItem]
}>()

// 展开子菜单 key 集合(内部管理,不对外双向)
const open_keys = ref<string[]>([])
const is_open = (key: string) => open_keys.value.includes(key)

const toggle_open = (item: MenuItem) => {
  if (props.uniqueOpened) {
    // 手风琴:仅保留当前项(已开则全关)
    open_keys.value = is_open(item.key) ? [] : [item.key]
  } else {
    open_keys.value = is_open(item.key)
      ? open_keys.value.filter(k => k !== item.key)
      : [...open_keys.value, item.key]
  }
}

const handle_select = (item: MenuItem) => {
  if (item.disabled) return
  emit('update:active', item.key)
  emit('select', item)
}


provide('kp-menu', {
  mode: computed(() => props.mode),
  color: computed(() => props.color),
  router: computed(() => props.router),
  active: computed(() => props.active),
  is_open,
  toggle_open,
  handle_select
})
</script>

<template>
  <div
    class="kp-menu"
    :class="[
      `kp-menu--${color}`,
      `kp-menu--${mode}`
    ]"
  >
    <!-- 顶部:标题 -->
    <div v-if="title || $slots.title" class="kp-menu__header">
      <slot name="title">
        <span v-if="title" class="kp-menu__title">{{ title }}</span>
      </slot>
    </div>

    <div class="kp-menu__list">
      <MenuNode
        v-for="item in items"
        :key="item.key"
        :item="item"
        :level="0"
      />
    </div>
  </div>
</template>

<style scoped>
.kp-menu {
  font-family: var(--font-mono);
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: var(--space-md);
}

/* 颜色变量(子组件 MenuNode 继承) */
.kp-menu--cyan    { --kp-c: var(--neon-cyan);    --kp-c-glow: var(--glow-cyan);    --kp-c-fill: var(--cyan-fill-weak); }
.kp-menu--magenta { --kp-c: var(--neon-magenta); --kp-c-glow: var(--glow-magenta); --kp-c-fill: var(--magenta-fill-weak); }
.kp-menu--green   { --kp-c: var(--neon-green);   --kp-c-glow: var(--glow-green);   --kp-c-fill: var(--green-fill-weak); }
.kp-menu--yellow  { --kp-c: var(--neon-yellow);  --kp-c-glow: var(--glow-yellow);  --kp-c-fill: var(--yellow-fill-weak); }

/* ========== 顶部 header ========== */
.kp-menu__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  margin-bottom: var(--space-md);
  padding-bottom: var(--space-sm);
  border-bottom: 1px solid var(--border-color);
}
.kp-menu__title {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
  color: var(--text-muted);
  text-transform: uppercase;
  white-space: nowrap;
  overflow: hidden;
}

/* 折叠按钮 */
.kp-menu__collapse-btn {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  cursor: pointer;
  transition: color var(--transition-fast), border-color var(--transition-fast);
}
.kp-menu__collapse-btn:hover {
  color: var(--kp-c);
  border-color: var(--kp-c);
}

/* ========== 列表容器 ========== */
.kp-menu__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

/* ========== horizontal 模式 ========== */
.kp-menu--horizontal {
  display: inline-flex;
  align-items: stretch;
}
.kp-menu--horizontal .kp-menu__header {
  margin-bottom: 0;
  margin-right: var(--space-md);
  padding-bottom: 0;
  padding-right: var(--space-md);
  border-bottom: none;
  border-right: 1px solid var(--border-color);
}
.kp-menu--horizontal .kp-menu__list {
  flex-direction: row;
  align-items: center;
  gap: var(--space-xs);
}
/* 横向模式隐藏副标题,节省空间 */
.kp-menu--horizontal .kp-menu__list > .kp-menu-node .kp-menu__en {
  display: none;
}

</style>
