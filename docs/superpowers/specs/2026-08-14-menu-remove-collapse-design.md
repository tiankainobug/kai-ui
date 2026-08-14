# 导航菜单 - 移除整体折叠功能设计文档

## 需求背景

当前 Menu 组件支持两种展开/收起功能：
1. **子菜单展开/收起** - 垂直模式下，点击父菜单可以展开/收起子菜单
2. **整体菜单折叠** - 垂直模式右上角有折叠按钮，点击后整个菜单收起变窄，只显示图标

用户需求：**去掉整体折叠功能**，保留子菜单的展开/收起功能。

## 设计方案

### 修改范围

| 文件 | 修改内容 |
|------|----------|
| `src/components/Menu.vue` | 删除 `collapsed` prop、相关事件 emit、折叠按钮、折叠样式类 |
| `src/components/MenuNode.vue` | 移除 `collapsed` 注入依赖，移除折叠态相关逻辑和样式，垂直模式始终使用内联子菜单 |
| `src/components/MenuShowcase.vue` | 删除折叠侧栏演示示例，更新 Props/Events API 文档 |

### 详细设计

#### 1. Menu.vue 修改

**删除内容：**
- Props 中删除 `collapsed?: boolean`
- withDefaults 默认值中删除 `collapsed: false`
- Emits 中删除 `update:collapsed` 和 `toggle-collapse`
- 删除 `toggle_collapse` 方法
- template 中删除折叠按钮 `<button class="kp-menu__collapse-btn">`
- 模板 class 中删除 `{ 'is-collapsed': collapsed && mode === 'vertical' }`
- provide 中删除 `collapsed: computed(() => props.collapsed)`

**保留内容：**
- 所有子菜单展开/收起逻辑（`open_keys`、`toggle_open` 等）完全保留
- 标题区域保留，只删除折叠按钮

#### 2. MenuNode.vue 修改

**删除内容：**
- 从 inject 上下文删除 `collapsed`
- 删除计算属性 `is_collapsed_top`（折叠态顶层项判断）
- 删除计算属性 `is_inline_sub` 中对 `!ctx.collapsed.value` 的依赖判断
- 模板中删除 `is-collapsed-top` class
- 删除折叠态顶层项相关样式（`.kp-menu-node.is-collapsed-top` 相关）
- 删除浮层子菜单在折叠态弹出的逻辑

**修改逻辑：**
- `is_inline_sub` 改为：`computed(() => ctx.mode.value === 'vertical')`
  - 垂直模式下始终使用内联子菜单，不再判断 `collapsed`
  - 水平模式保持原有行为（使用浮层子菜单）

**保留内容：**
- 子菜单点击展开/收起交互完全保留
- 水平模式浮层子菜单 hover 弹出完全保留

#### 3. MenuShowcase.vue 修改

**删除内容：**
- 删除 `collapsed` ref 状态
- 删除"折叠侧栏"演示区块
- 删除外部切换折叠状态的按钮
- Props 表格删除 `collapsed` 一行
- Events 表格删除 `update:collapsed` 和 `toggle-collapse` 两行

**保留内容：**
- 垂直模式、水平模式、路由模式演示都保留
- 代码示例中移除折叠相关用法

### 最终效果

- 垂直模式菜单始终保持展开宽度，没有折叠按钮，不能整体收起
- 所有子菜单保持原有的展开/收起交互
- 代码体积减小，API 更简洁

## API 变更

### 删除的 Props

| Prop | 类型 | 说明 |
|------|------|------|
| `collapsed` | `boolean` | 折叠侧栏（仅 vertical） |

### 删除的 Events

| Event | 参数 | 说明 |
|-------|------|------|
| `update:collapsed` | `(collapsed: boolean)` | 折叠状态变化（配合 v-model:collapsed） |
| `toggle-collapse` | `(collapsed: boolean)` | 点击折叠按钮时触发 |

## 兼容性说明

- 如果用户代码中之前使用了 `collapsed` prop 或相关事件，这些将不再生效
- 需要使用者移除相关代码
- 子菜单功能完全兼容，无破坏性变更

## 验收标准

- [ ] Menu 组件没有折叠按钮，不能整体折叠
- [ ] 子菜单点击展开/收起功能正常工作
- [ ] 水平模式工作正常
- [ ] 路由模式工作正常
- [ ] 展示页代码和文档更新正确
