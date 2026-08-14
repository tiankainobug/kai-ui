# 移除 Menu 整体折叠功能 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 移除 Menu 组件的整体折叠功能，保留子菜单的展开/收起功能，使垂直模式菜单始终保持展开状态。

**Architecture:** 这是对现有组件的增量修改，删除不需要的 props、事件、UI 元素和样式代码。Menu 组件不再接受 `collapsed` prop，MenuNode 组件不再依赖 `collapsed` 状态，垂直模式始终使用内联子菜单。

**Tech Stack:** Vue 3 + TypeScript + 原生 CSS（scoped）

---

## 文件修改概览

| 文件 | 操作 | 说明 |
|------|------|------|
| `src/components/Menu.vue` | 修改 | 删除 `collapsed` prop、折叠按钮、相关 emit 和样式 |
| `src/components/MenuNode.vue` | 修改 | 移除 `collapsed` 依赖，调整内联子菜单判断逻辑，删除折叠态样式 |
| `src/components/MenuShowcase.vue` | 修改 | 删除折叠演示示例，更新 API 文档 |

---

### Task 1: 修改 Menu.vue - 删除折叠相关定义

**Files:**
- Modify: `src/components/Menu.vue:1-72`

- [ ] **Step 1: 删除 Props 中的 collapsed 定义**

删除：
```ts
interface Props {
  items?: MenuItem[]
  mode?: 'horizontal' | 'vertical'
  active?: string
  router?: boolean
  collapsed?: boolean  // 删除这行
  uniqueOpened?: boolean
  color?: 'cyan' | 'magenta' | 'green' | 'yellow'
  title?: string
}
```

保留：
```ts
interface Props {
  items?: MenuItem[]
  mode?: 'horizontal' | 'vertical'
  active?: string
  router?: boolean
  uniqueOpened?: boolean
  color?: 'cyan' | 'magenta' | 'green' | 'yellow'
  title?: string
}
```

- [ ] **Step 2: 删除 withDefaults 中的 collapsed 默认值**

删除：
```ts
const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  mode: 'vertical',
  active: '',
  router: false,
  collapsed: false,  // 删除这行
  uniqueOpened: false,
  color: 'cyan',
  title: ''
})
```

保留：
```ts
const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  mode: 'vertical',
  active: '',
  router: false,
  uniqueOpened: false,
  color: 'cyan',
  title: ''
})
```

- [ ] **Step 3: 删除 Emits 中的折叠相关事件**

删除：
```ts
const emit = defineEmits<{
  'update:active': [key: string]
  'update:collapsed': [collapsed: boolean]  // 删除这行
  select: [item: MenuItem]
  'toggle-collapse': [collapsed: boolean]  // 删除这行
}>
```

保留：
```ts
const emit = defineEmits<{
  'update:active': [key: string]
  select: [item: MenuItem]
}>
```

- [ ] **Step 4: 删除 toggle_collapse 方法**

删除整个方法：
```ts
// 删除这整个方法
const toggle_collapse = () => {
  emit('update:collapsed', !props.collapsed)
  emit('toggle-collapse', !props.collapsed)
}
```

- [ ] **Step 5: 修改 provide，删除 collapsed**

删除：
```ts
provide('kp-menu', {
  mode: computed(() => props.mode),
  collapsed: computed(() => props.collapsed),  // 删除这行
  color: computed(() => props.color),
  router: computed(() => props.router),
  active: computed(() => props.active),
  is_open,
  toggle_open,
  handle_select
})
```

保留：
```ts
provide('kp-menu', {
  mode: computed(() => props.mode),
  color: computed(() => props.color),
  router: computed(() => props.router),
  active: computed(() => props.active),
  is_open,
  toggle_open,
  handle_select
})
```

- [ ] **Step 6: Commit**

```bash
git add src/components/Menu.vue
git commit -m "refactor(menu): 移除整体折叠相关类型定义"
```

---

### Task 2: 修改 Menu.vue 模板 - 删除折叠按钮和折叠样式

**Files:**
- Modify: `src/components/Menu.vue:74-105`

- [ ] **Step 1: 删除根元素 class 中的 is-collapsed 判断**

修改前：
```html
<div
  class="kp-menu"
  :class="[
    `kp-menu--${color}`,
    `kp-menu--${mode}`,
    { 'is-collapsed': collapsed && mode === 'vertical' }
  ]"
>
```

修改后：
```html
<div
  class="kp-menu"
  :class="[
    `kp-menu--${color}`,
    `kp-menu--${mode}`
  ]"
>
```

- [ ] **Step 2: 删除 header 中的折叠按钮**

修改前（lines 84-94）：
```html
<div v-if="title || $slots.title || mode === 'vertical'" class="kp-menu__header">
  <slot name="title">
    <span v-if="title" class="kp-menu__title">{{ title }}</span>
  </slot>
  <button
    v-if="mode === 'vertical'"
    class="kp-menu__collapse-btn"
    :title="collapsed ? '展开' : '收起'"
    @click="toggle_collapse"
  >{{ collapsed ? '»' : '«' }}</button>
</div>
```

修改后：
```html
<div v-if="title || $slots.title" class="kp-menu__header">
  <slot name="title">
    <span v-if="title" class="kp-menu__title">{{ title }}</span>
  </slot>
</div>
```

> 说明：原来 `mode === 'vertical'` 总是渲染 header，现在只在有 title 或 title slot 存在时才渲染 header。

- [ ] **Step 3: Commit**

```bash
git add src/components/Menu.vue
git commit -m "refactor(menu): 删除折叠按钮和折叠样式类"
```

---

### Task 3: 修改 Menu.vue 样式 - 删除折叠态样式

**Files:**
- Modify: `src/components/Menu.vue:107-202`

- [ ] **Step 1: 删除 .is-collapsed 相关样式（lines 193-201）**

完全删除这段代码：
```css
/* ========== 折叠态:收窄宽度 ========== */
.kp-menu.is-collapsed {
  width: 56px;
  padding: var(--space-md) var(--space-xs);
}
.kp-menu.is-collapsed .kp-menu__title {
  display: none;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Menu.vue
git commit -m "refactor(menu): 删除折叠态样式"
```

---

### Task 4: 修改 MenuNode.vue - 移除 collapsed 依赖

**Files:**
- Modify: `src/components/MenuNode.vue:14-65`

- [ ] **Step 1: 从 MenuCtx 接口删除 collapsed**

修改前：
```ts
interface MenuCtx {
  mode: ComputedRef<'horizontal' | 'vertical'>
  collapsed: ComputedRef<boolean>  // 删除这行
  color: ComputedRef<string>
  router: ComputedRef<boolean>
  active: ComputedRef<string>
  is_open: (key: string) => boolean
  toggle_open: (item: MenuItem) => void
  handle_select: (item: MenuItem) => void
}
```

修改后：
```ts
interface MenuCtx {
  mode: ComputedRef<'horizontal' | 'vertical'>
  color: ComputedRef<string>
  router: ComputedRef<boolean>
  active: ComputedRef<string>
  is_open: (key: string) => boolean
  toggle_open: (item: MenuItem) => void
  handle_select: (item: MenuItem) => void
}
```

- [ ] **Step 2: 修改 is_inline_sub 计算属性**

修改前：
```ts
// 子菜单内联展开条件:垂直模式且未折叠。其余场景(horizontal / 折叠态)用浮层
const is_inline_sub = computed(() => ctx.mode.value === 'vertical' && !ctx.collapsed.value)
```

修改后：
```ts
// 子菜单内联展开条件:垂直模式。其余场景(horizontal)用浮层
const is_inline_sub = computed(() => ctx.mode.value === 'vertical')
```

- [ ] **Step 3: 删除 is_collapsed_top 计算属性**

删除这行：
```ts
// 垂直折叠态顶层项:隐藏文字只留图标
const is_collapsed_top = computed(() => ctx.collapsed.value && ctx.mode.value === 'vertical' && props.level === 0)
```

- [ ] **Step 4: Commit**

```bash
git add src/components/MenuNode.vue
git commit -m "refactor(menu): 移除 MenuNode 对 collapsed 的依赖"
```

---

### Task 5: 修改 MenuNode.vue 模板 - 删除折叠态相关代码

**Files:**
- Modify: `src/components/MenuNode.vue:68-140`

- [ ] **Step 1: 删除根元素 class 中的 is-collapsed-top**

修改前：
```html
<div
  class="kp-menu-node"
  :class="{ 'is-collapsed-top': is_collapsed_top, 'is-horizontal-top': is_horizontal_top }"
>
```

修改后：
```html
<div
  class="kp-menu-node"
  :class "{ 'is-horizontal-top': is_horizontal_top }"
>
```

- [ ] **Step 2: 删除图标回退逻辑中的 is_collapsed_top 判断**

修改前（line 105-106）：
```html
<span v-if="item.icon" class="kp-menu__icon">{{ item.icon }}</span>
<span v-else-if="is_collapsed_top" class="kp-menu__icon">{{ item.label.charAt(0) }}</span>
```

修改后：
```html
<span v-if="item.icon" class="kp-menu__icon">{{ item.icon }}</span>
```

- [ ] **Step 3: 删除文本区域的 is_collapsed_top 判断（同一位置）**

修改前不变，删除第二行的条件判断。

- [ ] **Step 4: Commit**

```bash
git add src/components/MenuNode.vue
git commit -m "refactor(menu): 从模板删除折叠态相关代码"
```

---

### Task 6: 修改 MenuNode.vue 样式 - 删除折叠态样式

**Files:**
- Modify: `src/components/MenuNode.vue:142-342`

- [ ] **Step 1: 删除 .kp-menu-node.is-collapsed-top 相关所有样式（lines 309-340）**

完全删除这段代码：
```css
/* ========== 折叠态顶层项 ========== */
.kp-menu-node.is-collapsed-top > .kp-menu__item {
  justify-content: center;
  padding: 10px 0;
}
.kp-menu-node.is-collapsed-top > .kp-menu__item .kp-menu__text,
.kp-menu-node.is-collapsed-top > .kp-menu__item .kp-menu__arrow {
  display: none;
}

/* 折叠态 hover tooltip:仅叶子节点显示(父节点显示浮层) */
.kp-menu-node.is-collapsed-top > .kp-menu__item:not(.has-children)::after {
  content: attr(data-tip);
  position: absolute;
  left: calc(100% + var(--space-sm));
  top: 50%;
  transform: translateY(-50%);
  padding: 4px 8px;
  background: var(--bg-elevated);
  border: 1px solid var(--kp-c);
  border-radius: var(--radius-sm);
  color: var(--kp-c);
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: opacity var(--transition-fast);
  z-index: 101;
}
.kp-menu-node.is-collapsed-top > .kp-menu__item:not(.has-children):hover::after {
  opacity: 1;
  visibility: visible;
}
```

- [ ] **Step 2: 也删除之前选择器中 .kp-menu-node.is-collapsed-top 的部分**

检查确认没有其他残留。

- [ ] **Step 3: Commit**

```bash
git add src/components/MenuNode.vue
git commit -m "refactor(menu): 删除折叠态顶层项样式"
```

---

### Task 7: 修改 MenuShowcase.vue - 删除折叠演示

**Files:**
- Modify: `src/components/MenuShowcase.vue:1-187`

- [ ] **Step 1: 删除 collapsed ref 状态**

删除 line 33：
```ts
// 折叠态演示
const collapsed = ref(false)
```

- [ ] **Step 2: 删除"折叠侧栏"演示区块（template 中 lines 107-121）**

完全删除这个 div 区块：
```html
<!-- 折叠侧栏 -->
<div>
  <span class="kp-label">折叠侧栏</span>
  <div class="menu-stage">
    <Menu
      :items="vertical_items"
      v-model:active="active_key"
      v-model:collapsed="collapsed"
      color="magenta"
    />
    <button class="menu-toggle" @click="collapsed = !collapsed">
      {{ collapsed ? '展开 »' : '« 收起' }}
    </button>
  </div>
</div>
```

- [ ] **Step 3: 删除 Props 表格中的 collapsed 行**

修改前（line 74）：
```ts
{ prop: 'collapsed', desc: '折叠侧栏(仅 vertical)', type: 'Boolean', default: 'false', options: '-' },
```

删除这一行。

- [ ] **Step 4: 删除 Events 表格中的折叠相关两行（lines 82-83）**

删除：
```ts
{ name: 'update:collapsed', desc: '折叠状态变化(配合 v-model:collapsed)', param: '(collapsed: Boolean)' },
{ name: 'toggle-collapse', desc: '点击折叠按钮时触发', param: '(collapsed: Boolean)' }
```

只保留：
```ts
const menu_events: Record<string, string>[] = [
  { name: 'update:active', desc: '选中项变化(配合 v-model)', param: '(key: String)' },
  { name: 'select', desc: '点击叶子项时触发', param: '(item: MenuItem)' },
]
```

- [ ] **Step 5: 从代码示例中移除折叠相关注释（可选，不影响功能）**

代码示例中已有注释，不需要修改太多。

- [ ] **Step 6: Commit**

```bash
git add src/components/MenuShowcase.vue
git commit -m "docs(menu): 删除折叠演示，更新 API 文档"
```

---

### Task 8: 验证修改结果

- [ ] **Step 1: 检查类型错误**

运行类型检查（如果项目有）：
```bash
npx vue-tsc --noEmit
```

预期：没有类型错误

- [ ] **Step 2: 启动开发服务验证功能**

启动项目，访问 Menu 展示页验证：
- 垂直模式没有折叠按钮
- 菜单始终保持展开宽度
- 子菜单点击展开/收起正常工作
- 水平模式正常工作
- 路由模式正常工作

- [ ] **Step 3: 最终检查确认所有折叠相关代码已移除**

搜索整个项目确认：
```bash
grep -r "collapsed\|toggle-collapse\|update:collapsed" src/components/Menu*.vue
```

预期结果：
- Menu.vue: 没有匹配
- MenuNode.vue: `popup_dir` 计算属性中提到"折叠态"是注释，不影响代码
- MenuShowcase.vue: 没有匹配

