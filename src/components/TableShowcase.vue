<script setup lang="ts">
import { ref } from 'vue'
import Table from '@/components/Table.vue'
import Button from '@/components/Button.vue'
import CodeBlock from '@/components/CodeBlock.vue'
import ApiTable from '@/components/ApiTable.vue'
import { props_columns, events_columns } from '@/data/api-columns'
import type { TableColumn } from '@/components/Table.vue'

const columns: TableColumn[] = [
  { key: 'id', label: 'ID', width: 60, align: 'center', sortable: true },
  { key: 'name', label: '用户名', width: 120, fixed: 'left' },
  { key: 'role', label: '角色', width: 100, sortable: true },
  { key: 'email', label: '邮箱', width: 200, ellipsis: true },
  { key: 'status', label: '状态', width: 90, align: 'center' },
  { key: 'created', label: '创建时间', width: 150, sortable: true },
  { key: 'operation', label: '操作', width: 100, fixed: 'right', align: 'center' }
]

const table_data = [
  { id: 1, name: 'neo', role: 'admin', email: 'neo@matrix.io', status: 'active', created: '2077-01-12 09:30' },
  { id: 2, name: 'trinity', role: 'dev', email: 'trinity@matrix.io', status: 'active', created: '2077-01-15 14:22' },
  { id: 3, name: 'morpheus', role: 'admin', email: 'morpheus@matrix.io', status: 'offline', created: '2077-02-03 08:11' },
  { id: 4, name: 'tank', role: 'dev', email: 'tank@matrix.io', status: 'active', created: '2077-02-10 16:45' },
  { id: 5, name: 'switch', role: 'guest', email: 'switch@matrix.io', status: 'offline', created: '2077-03-01 11:00' },
  { id: 6, name: 'cypher', role: 'guest', email: 'cypher@matrix.io', status: 'active', created: '2077-03-12 19:33' },
  { id: 7, name: 'apoc', role: 'dev', email: 'apoc@matrix.io', status: 'offline', created: '2077-04-05 07:20' },
  { id: 8, name: 'dozer', role: 'dev', email: 'dozer@matrix.io', status: 'active', created: '2077-04-18 13:55' }
]

const loading = ref(false)
const toggle_loading = () => {
  loading.value = true
  setTimeout(() => { loading.value = false }, 2000)
}

// 事件日志(保留最近 5 条)
const event_log = ref<string[]>([])
const push_log = (msg: string) => {
  event_log.value.unshift(msg)
  if (event_log.value.length > 5) event_log.value.pop()
}
const on_selection_change = (rows: any[]) => push_log(`[selection-change] 选中 ${rows.length} 行`)
const on_sort_change = (p: { key: string | null; order: string | null }) =>
  push_log(`[sort-change] ${p.key || '无'} · ${p.order || '取消'}`)
const on_row_click = (row: any, index: number) => push_log(`[row-click] #${index} ${row.name}`)
const on_edit = (row: any, e: MouseEvent) => {
  e.stopPropagation()
  push_log(`[edit] 编辑 ${row.name}`)
}

const table_code = `<KpTable
  :data="data"
  :columns="columns"
  row-key="id"
  selectable
  stripe
  :height="320"
>
  <template #cell-status="{ row }">{{ row.status }}</template>
  <template #cell-operation="{ row }">
    <KpButton size="sm" @click="edit(row)">编辑</KpButton>
  </template>
</KpTable>`

const table_props: Record<string, string>[] = [
  { prop: 'data', desc: '数据源', type: 'Array', default: '[]', options: '-' },
  { prop: 'columns', desc: '列配置', type: 'TableColumn[]', default: '[]', options: '-' },
  { prop: 'rowKey', desc: '行唯一标识字段或函数', type: 'String / Function', default: "'id'", options: '-' },
  { prop: 'selectable', desc: '显示选择列', type: 'Boolean', default: 'false', options: '-' },
  { prop: 'bordered', desc: '边框模式', type: 'Boolean', default: 'false', options: '-' },
  { prop: 'stripe', desc: '斑马纹', type: 'Boolean', default: 'false', options: '-' },
  { prop: 'size', desc: '尺寸', type: 'String', default: 'md', options: 'sm / md / lg' },
  { prop: 'height', desc: '固定表头(限高滚动)', type: 'String / Number', default: '-', options: '-' },
  { prop: 'loading', desc: '加载态', type: 'Boolean', default: 'false', options: '-' },
  { prop: 'emptyText', desc: '空数据文字', type: 'String', default: '暂无数据', options: '-' },
  { prop: 'color', desc: '主题色', type: 'String', default: 'cyan', options: 'cyan / magenta / green / yellow' }
]
const col_props: Record<string, string>[] = [
  { prop: 'key', desc: '字段名(对应 data)', type: 'String', default: '-', options: '-' },
  { prop: 'label', desc: '表头文字', type: 'String', default: '-', options: '-' },
  { prop: 'width', desc: '列宽', type: 'String / Number', default: '-', options: '-' },
  { prop: 'align', desc: '对齐', type: 'String', default: 'left', options: 'left / center / right' },
  { prop: 'sortable', desc: '排序:true 本地 / custom 远程', type: 'Boolean / String', default: 'false', options: 'true / custom' },
  { prop: 'sortMethod', desc: '自定义排序函数', type: 'Function', default: '-', options: '-' },
  { prop: 'ellipsis', desc: '溢出省略', type: 'Boolean', default: 'false', options: '-' },
  { prop: 'fixed', desc: '固定列', type: 'String', default: '-', options: 'left / right' }
]
const table_events: Record<string, string>[] = [
  { name: 'sort-change', desc: '排序变化', param: '({ key, order })' },
  { name: 'selection-change', desc: '选择变化', param: '(rows: Array)' },
  { name: 'row-click', desc: '点击行', param: '(row, index, event)' },
  { name: 'cell-click', desc: '点击单元格', param: '(row, column, event)' }
]
const table_methods: Record<string, string>[] = [
  { name: 'sort', desc: '手动排序', param: '(key, order)' },
  { name: 'toggle_row_selection', desc: '切换行选中', param: '(row, selected?)' },
  { name: 'clear_selection', desc: '清空选择', param: '()' }
]
</script>

<template>
  <section class="kp-section">
    <h2 class="kp-section__title">数据表格 / TABLE</h2>

    <div class="kp-demo">
      <!-- 完整示例:选择 + 固定列 + 排序 + 斑马纹 + 固定表头 + 自定义单元格 -->
      <div>
        <span class="kp-label">完整示例</span>
        <Table
          :data="table_data"
          :columns="columns"
          row-key="id"
          selectable
          stripe
          :height="320"
          color="cyan"
          @selection-change="on_selection_change"
          @sort-change="on_sort_change"
          @row-click="on_row_click"
        >
          <template #cell-status="{ row }">
            <span class="status-tag" :class="row.status === 'active' ? 'is-active' : 'is-offline'">
              {{ row.status === 'active' ? '在线' : '离线' }}
            </span>
          </template>
          <template #cell-operation="{ row }">
            <Button size="sm" variant="ghost" @click="on_edit(row, $event)">编辑</Button>
          </template>
        </Table>
      </div>

      <!-- 加载态 -->
      <div>
        <span class="kp-label">加载态</span>
        <div>
          <div class="table-actions">
            <Button variant="primary" @click="toggle_loading">触发加载(2s)</Button>
          </div>
          <Table :data="table_data" :columns="columns.slice(0, 5)" :loading="loading" color="magenta" />
        </div>
      </div>

      <!-- 事件日志 -->
      <div>
        <span class="kp-label">事件日志</span>
        <div class="event-log">
          <p v-for="(log, i) in event_log" :key="i" class="event-log__item">&gt; {{ log }}</p>
          <p v-if="!event_log.length" class="event-log__empty">&gt; 交互表格以查看事件...</p>
        </div>
      </div>
    </div>

    <CodeBlock :code="table_code" />

    <div class="preview__api">
      <ApiTable title="Table Props" :columns="props_columns" :rows="table_props" />
      <ApiTable title="TableColumn 配置" :columns="props_columns" :rows="col_props" />
      <ApiTable title="Events" :columns="events_columns" :rows="table_events" />
      <ApiTable title="Methods" :columns="events_columns" :rows="table_methods" />
    </div>
  </section>
</template>

<style scoped>
.table-actions {
  display: flex;
  gap: var(--space-sm);
  margin-bottom: var(--space-sm);
}
.status-tag {
  display: inline-block;
  padding: 2px 10px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  letter-spacing: 1px;
}
.status-tag.is-active {
  color: var(--neon-green);
  background: var(--green-fill);
  border: 1px solid var(--neon-green);
  text-shadow: 0 0 4px var(--neon-green);
}
.status-tag.is-offline {
  color: var(--text-muted);
  background: var(--overlay-hover);
  border: 1px solid var(--border-color);
}
.event-log {
  padding: var(--space-md);
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  min-height: 60px;
}
.event-log__item {
  font-size: 12px;
  color: var(--neon-cyan);
  letter-spacing: 1px;
  line-height: 1.8;
}
.event-log__empty {
  font-size: 12px;
  color: var(--text-muted);
  letter-spacing: 1px;
}
</style>
