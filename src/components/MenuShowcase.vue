<script setup lang="ts">
import { ref } from 'vue'
import Menu from '@/components/Menu.vue'
import CodeBlock from '@/components/CodeBlock.vue'
import ApiTable from '@/components/ApiTable.vue'
import { props_columns, events_columns } from '@/data/api-columns'
import type { MenuItem } from '@/components/MenuNode.vue'

// 垂直模式演示数据:含子菜单与禁用项
const vertical_items: MenuItem[] = [
  { key: 'dashboard', label: '控制台', en: 'Dashboard', icon: '▣' },
  {
    key: 'system', label: '系统管理', en: 'System', icon: '⚙',
    children: [
      { key: 'user', label: '用户管理', en: 'User' },
      { key: 'role', label: '角色管理', en: 'Role' },
      { key: 'perm', label: '权限配置', en: 'Permission', disabled: true }
    ]
  },
  {
    key: 'monitor', label: '监控中心', en: 'Monitor', icon: '◉',
    children: [
      { key: 'log', label: '日志查询', en: 'Log' },
      { key: 'alert', label: '告警规则', en: 'Alert' }
    ]
  },
  { key: 'setting', label: '系统设置', en: 'Setting', icon: '§' }
]

const active_key = ref('dashboard')


// 水平模式精简数据
const horizontal_items: MenuItem[] = [
  { key: 'home', label: '首页', en: 'Home' },
  {
    key: 'prod', label: '产品', en: 'Product',
    children: [
      { key: 'list', label: '产品列表', en: 'List' },
      { key: 'cat', label: '产品分类', en: 'Category' }
    ]
  },
  { key: 'about', label: '关于', en: 'About' }
]
const h_active = ref('home')

// 路由模式:指向预览页已有路由,点击即跳转
const router_items: MenuItem[] = [
  { key: 'btn', label: '按钮', en: 'Button', path: '/preview/button' },
  { key: 'input', label: '输入框', en: 'Input', path: '/preview/input' },
  { key: 'modal', label: '对话框', en: 'Modal', path: '/preview/modal' }
]

const menu_code = `<KpMenu
  :items="items"
  v-model:active="active"
  title="// 系统菜单"
  unique-opened
/>

<!-- 水平模式 -->
<KpMenu :items="items" mode="horizontal" v-model:active="active" />

<!-- 路由模式 -->
<KpMenu :items="items" router />`

const menu_props: Record<string, string>[] = [
  { prop: 'items', desc: '菜单数据(支持 children 递归)', type: 'MenuItem[]', default: '[]', options: '-' },
  { prop: 'mode', desc: '方向', type: 'String', default: 'vertical', options: 'horizontal / vertical' },
  { prop: 'v-model:active', desc: '选中项 key', type: 'String', default: "''", options: '-' },
  { prop: 'router', desc: '路由模式(叶子项用 RouterLink)', type: 'Boolean', default: 'false', options: '-' },
  { prop: 'uniqueOpened', desc: '只展开一个子菜单', type: 'Boolean', default: 'false', options: '-' },
  { prop: 'color', desc: '主题色', type: 'String', default: 'cyan', options: 'cyan / magenta / green / yellow' },
  { prop: 'title', desc: '标题文字', type: 'String', default: "''", options: '-' }
]
const menu_events: Record<string, string>[] = [
  { name: 'update:active', desc: '选中项变化(配合 v-model)', param: '(key: String)' },
  { name: 'select', desc: '点击叶子项时触发', param: '(item: MenuItem)' }
]
</script>

<template>
  <section class="kp-section">
    <h2 class="kp-section__title">导航菜单 / MENU</h2>

    <div class="kp-demo">
      <!-- 垂直模式 · 手风琴 -->
      <div>
        <span class="kp-label">垂直 · 手风琴</span>
        <div class="menu-stage">
          <Menu
            :items="vertical_items"
            v-model:active="active_key"
            title="// 系统菜单"
            unique-opened
            color="cyan"
          />
          <p class="menu-echo">&gt; 当前选中:{{ active_key }}</p>
        </div>
      </div>


      <!-- 水平模式 -->
      <div>
        <span class="kp-label">水平模式</span>
        <div class="menu-stage menu-stage--h">
          <Menu
            :items="horizontal_items"
            mode="horizontal"
            v-model:active="h_active"
            color="green"
          />
        </div>
      </div>

      <!-- 路由模式 -->
      <div>
        <span class="kp-label">路由模式</span>
        <div class="menu-stage">
          <Menu :items="router_items" router color="yellow" />
          <p class="menu-echo">&gt; 点击项跳转对应预览页</p>
        </div>
      </div>
    </div>

    <CodeBlock :code="menu_code" />

    <div class="preview__api">
      <ApiTable title="Props" :columns="props_columns" :rows="menu_props" />
      <ApiTable title="Events" :columns="events_columns" :rows="menu_events" />
    </div>
  </section>
</template>

<style scoped>
.menu-stage {
  display: flex;
  align-items: flex-start;
  gap: var(--space-lg);
  flex-wrap: wrap;
}
.menu-stage--h {
  width: 100%;
}
.menu-echo {
  font-size: 12px;
  color: var(--neon-green);
  letter-spacing: 1px;
  align-self: center;
}
</style>
