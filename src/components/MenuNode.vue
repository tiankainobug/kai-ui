<script lang="ts">
// 菜单项数据结构(支持任意层级递归)
export interface MenuItem {
  key: string
  label: string
  en?: string           // 副标题(呼应终端风双行菜单)
  path?: string         // 路由路径,router 模式下生效
  icon?: string         // 图标(文本字符)
  disabled?: boolean
  children?: MenuItem[]
}
</script>

<script setup lang="ts">
import { computed, inject, type ComputedRef } from 'vue'
import { RouterLink } from 'vue-router'

defineOptions({ name: 'MenuNode' })

// 父级 Menu 通过 provide 注入的上下文
interface MenuCtx {
  mode: ComputedRef<'horizontal' | 'vertical'>
  color: ComputedRef<string>
  router: ComputedRef<boolean>
  active: ComputedRef<string>
  is_open: (key: string) => boolean
  toggle_open: (item: MenuItem) => void
  handle_select: (item: MenuItem) => void
}

interface Props {
  item: MenuItem
  level?: number
}

const props = withDefaults(defineProps<Props>(), {
  level: 0
})

const ctx = inject<MenuCtx>('kp-menu')!

const has_children = computed(() => !!props.item.children && props.item.children.length > 0)
const opened = computed(() => ctx.is_open(props.item.key))
const is_active = computed(() => ctx.active.value === props.item.key)
const is_disabled = computed(() => !!props.item.disabled)

// horizontal 顶层项:选中指示条改底部
const is_horizontal_top = computed(() => ctx.mode.value === 'horizontal' && props.level === 0)
// 子菜单内联展开条件:垂直模式。其余场景(horizontal)用浮层
const is_inline_sub = computed(() => ctx.mode.value === 'vertical')
// 浮层弹出方向:horizontal 顶层向下,其余向右
const popup_dir = computed(() => ctx.mode.value === 'horizontal' && props.level === 0 ? 'down' : 'right')

// 点击:有子菜单且内联模式则展开/收起,叶子节点则选中
const handle_click = () => {
  if (is_disabled.value) return
  if (has_children.value && is_inline_sub.value) {
    ctx.toggle_open(props.item)
  } else if (!has_children.value) {
    ctx.handle_select(props.item)
  }
}
</script>

<template>
  <div
    class="kp-menu-node"
    :class="{ 'is-horizontal-top': is_horizontal_top }"
  >
    <!-- 路由模式叶子节点:RouterLink 渲染,active-class 复用选中态 -->
    <RouterLink
      v-if="!has_children && !is_disabled && ctx.router.value && item.path"
      :to="item.path"
      class="kp-menu__item"
      :class="{ 'is-active': is_active, 'is-leaf': true }"
      :data-tip="item.label"
      active-class="is-active"
      exact-active-class="is-active"
      @click="handle_click"
    >
      <span v-if="item.icon" class="kp-menu__icon">{{ item.icon }}</span>
      <span class="kp-menu__text">
        <span class="kp-menu__label">{{ item.label }}</span>
        <span v-if="item.en" class="kp-menu__en">{{ item.en }}</span>
      </span>
    </RouterLink>

    <!-- 父节点 / 非路由节点 / 禁用节点 -->
    <div
      v-else
      class="kp-menu__item"
      :class="{
        'is-active': is_active,
        'is-disabled': is_disabled,
        'is-open': opened,
        'has-children': has_children
      }"
      :data-tip="item.label"
      @click="handle_click"
    >
      <span v-if="item.icon" class="kp-menu__icon">{{ item.icon }}</span>
      <span class="kp-menu__text">
        <span class="kp-menu__label">{{ item.label }}</span>
        <span v-if="item.en" class="kp-menu__en">{{ item.en }}</span>
      </span>
      <span v-if="has_children && is_inline_sub" class="kp-menu__arrow">›</span>

      <!-- 浮层子菜单:horizontal / 折叠态下 hover 触发 -->
      <div
        v-if="has_children && !is_inline_sub"
        class="kp-menu__popup"
        :class="`kp-menu__popup--${popup_dir}`"
      >
        <MenuNode
          v-for="child in item.children"
          :key="child.key"
          :item="child"
          :level="level + 1"
        />
      </div>
    </div>

    <!-- 内联子菜单:垂直非折叠,grid 0fr->1fr 展开动画 -->
    <div v-if="has_children && is_inline_sub" class="kp-menu__sub" :class="{ 'is-open': opened }">
      <div class="kp-menu__sub-inner">
        <MenuNode
          v-for="child in item.children"
          :key="child.key"
          :item="child"
          :level="level + 1"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.kp-menu-node {
  position: relative;
  font-family: var(--font-mono);
}

/* ========== 菜单项 ========== */
.kp-menu__item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  text-decoration: none;
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast);
}

/* 选中态左侧发光指示条 */
.kp-menu__item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 0;
  background: var(--kp-c);
  box-shadow: 0 0 8px var(--kp-c);
  border-radius: 2px;
  transition: height var(--transition-base);
}

.kp-menu__item:hover {
  color: var(--text-primary);
  background: var(--kp-c-fill);
}

.kp-menu__item.is-active {
  color: var(--kp-c);
  background: var(--kp-c-fill);
  text-shadow: 0 0 6px var(--kp-c);
}
.kp-menu__item.is-active::before {
  height: 60%;
}

/* 父项展开高亮 */
.kp-menu__item.is-open {
  color: var(--kp-c);
}

/* 禁用 */
.kp-menu__item.is-disabled {
  opacity: 0.4;
  cursor: not-allowed;
  pointer-events: none;
}

/* 图标 */
.kp-menu__icon {
  flex-shrink: 0;
  width: 18px;
  text-align: center;
  color: var(--kp-c);
}

/* 文本:label + en 两行 */
.kp-menu__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}
.kp-menu__label {
  font-size: 14px;
  line-height: 1.2;
  white-space: nowrap;
}
.kp-menu__en {
  font-size: 11px;
  color: var(--text-muted);
  letter-spacing: 1px;
  line-height: 1.2;
}
.kp-menu__item.is-active .kp-menu__en {
  color: var(--kp-c);
  opacity: 0.7;
}

/* 子菜单箭头:展开旋转 90° */
.kp-menu__arrow {
  flex-shrink: 0;
  color: var(--text-muted);
  transition: transform var(--transition-base);
}
.kp-menu__item.is-open .kp-menu__arrow {
  transform: rotate(90deg);
  color: var(--kp-c);
}

/* ========== horizontal 顶层:选中指示条改底部横条 ========== */
.kp-menu-node.is-horizontal-top > .kp-menu__item::before {
  left: 50%;
  top: auto;
  bottom: 0;
  transform: translateX(-50%);
  width: 0;
  height: 2px;
  transition: width var(--transition-base);
}
.kp-menu-node.is-horizontal-top > .kp-menu__item.is-active::before {
  width: 60%;
  height: 2px;
}

/* ========== 内联子菜单:grid 0fr->1fr 展开 ========== */
.kp-menu__sub {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--transition-slow);
}
.kp-menu__sub.is-open {
  grid-template-rows: 1fr;
}
.kp-menu__sub-inner {
  min-height: 0;
  overflow: hidden;
  padding-left: var(--space-md);
}

/* ========== 浮层子菜单:hover 触发 ========== */
.kp-menu__popup {
  position: absolute;
  z-index: 100;
  min-width: 180px;
  padding: var(--space-xs);
  background: var(--bg-elevated);
  border: 1px solid var(--kp-c);
  border-radius: var(--radius-sm);
  box-shadow: var(--kp-c-glow), 0 8px 24px var(--shadow-drop);
  opacity: 0;
  visibility: hidden;
  transition: opacity var(--transition-fast), transform var(--transition-fast);
}
/* 向下:horizontal 顶层 */
.kp-menu__popup--down {
  top: calc(100% + 4px);
  left: 0;
  transform: translateY(-4px);
}
/* 向右:深层 / 折叠态 */
.kp-menu__popup--right {
  top: 0;
  left: calc(100% + 4px);
  transform: translateX(-4px);
}
.kp-menu__item:hover > .kp-menu__popup {
  opacity: 1;
  visibility: visible;
  transform: translate(0, 0);
}

</style>
