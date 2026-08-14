<script lang="ts">
// 列配置
export interface TableColumn {
  key: string
  label: string
  width?: string | number
  minWidth?: string | number
  align?: 'left' | 'center' | 'right'
  sortable?: boolean | 'custom'   // true=本地排序, 'custom'=远程(emit sort-change)
  sortMethod?: (a: any, b: any) => number
  ellipsis?: boolean
  fixed?: 'left' | 'right'
}
</script>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Checkbox from '@/components/Checkbox.vue'

// 赛博朋克数据表格:列配置 / 排序 / 选择 / 固定表头 / fixed 固定列 / 自定义单元格
interface Props {
  data: any[]
  columns: TableColumn[]
  rowKey?: string | ((row: any) => string | number)
  bordered?: boolean
  stripe?: boolean
  size?: 'sm' | 'md' | 'lg'
  height?: string | number
  loading?: boolean
  emptyText?: string
  selectable?: boolean
  color?: 'cyan' | 'magenta' | 'green' | 'yellow'
}

const props = withDefaults(defineProps<Props>(), {
  rowKey: 'id',
  bordered: false,
  stripe: false,
  size: 'md',
  height: undefined,
  loading: false,
  emptyText: '暂无数据',
  selectable: false,
  color: 'cyan'
})

const emit = defineEmits<{
  'sort-change': [payload: { key: string | null; order: 'asc' | 'desc' | null }]
  'selection-change': [rows: any[]]
  'row-click': [row: any, index: number, event: MouseEvent]
  'cell-click': [row: any, column: TableColumn, event: MouseEvent]
}>()

// 行唯一标识
const get_row_key = (row: any): string | number => {
  if (typeof props.rowKey === 'function') return props.rowKey(row)
  return row[props.rowKey]
}

// 宽度转 px 数值(用于 sticky 偏移累计)
const to_px = (w: string | number | undefined): number => {
  if (w == null) return 0
  if (typeof w === 'number') return w
  return parseInt(String(w), 10) || 0
}

const selection_width = 48

// 实际渲染列:selectable 时在最左插入选择列(fixed left)
const render_columns = computed<TableColumn[]>(() => {
  if (!props.selectable) return props.columns
  return [
    { key: '__selection', label: '', fixed: 'left', width: selection_width, align: 'center' },
    ...props.columns
  ]
})

// 排序状态
const sort_key = ref<string | null>(null)
const sort_order = ref<'asc' | 'desc' | null>(null)

// 本地排序:sortable=true 时按 sortMethod 或默认比较;custom 不本地排
const sorted_data = computed(() => {
  if (!sort_key.value || !sort_order.value) return props.data
  const col = props.columns.find(c => c.key === sort_key.value)
  if (!col || col.sortable !== true) return props.data
  const method = col.sortMethod || ((a: any, b: any) => {
    const va = a[sort_key.value!]
    const vb = b[sort_key.value!]
    if (va == null) return 1
    if (vb == null) return -1
    if (typeof va === 'number' && typeof vb === 'number') return va - vb
    return String(va).localeCompare(String(vb))
  })
  const factor = sort_order.value === 'asc' ? 1 : -1
  return [...props.data].sort((a, b) => method(a, b) * factor)
})

// 点击列头排序:asc -> desc -> null 三态循环
const handle_sort = (col: TableColumn) => {
  if (!col.sortable) return
  if (sort_key.value !== col.key) {
    sort_key.value = col.key
    sort_order.value = 'asc'
  } else if (sort_order.value === 'asc') {
    sort_order.value = 'desc'
  } else if (sort_order.value === 'desc') {
    sort_key.value = null
    sort_order.value = null
  } else {
    sort_order.value = 'asc'
  }
  emit('sort-change', { key: sort_key.value, order: sort_order.value })
}

// 选中状态(内部管理 key 集合)
const selected_keys = ref<(string | number)[]>([])
const is_selected = (row: any) => selected_keys.value.includes(get_row_key(row))
const selected_rows = computed(() => {
  const key_set = new Set(selected_keys.value)
  return props.data.filter(row => key_set.has(get_row_key(row)))
})

const emit_selection = () => emit('selection-change', selected_rows.value)

const toggle_row = (row: any) => {
  const key = get_row_key(row)
  selected_keys.value = is_selected(row)
    ? selected_keys.value.filter(k => k !== key)
    : [...selected_keys.value, key]
  emit_selection()
}

// 全选:支持半选态
const is_all_selected = computed(() =>
  props.data.length > 0 && selected_keys.value.length === props.data.length
)
const is_indeterminate = computed(() =>
  selected_keys.value.length > 0 && selected_keys.value.length < props.data.length
)
const toggle_all = () => {
  selected_keys.value = is_all_selected.value ? [] : props.data.map(get_row_key)
  emit_selection()
}

const clear_selection = () => {
  selected_keys.value = []
  emit_selection()
}
const toggle_row_selection = (row: any, selected?: boolean) => {
  const key = get_row_key(row)
  const sel = selected ?? !is_selected(row)
  if (sel && !is_selected(row)) {
    selected_keys.value = [...selected_keys.value, key]
  } else if (!sel && is_selected(row)) {
    selected_keys.value = selected_keys.value.filter(k => k !== key)
  }
  emit_selection()
}
const sort = (key: string, order: 'asc' | 'desc' | null) => {
  sort_key.value = key
  sort_order.value = order
  emit('sort-change', { key, order })
}

defineExpose({ toggle_row_selection, clear_selection, sort })

// data 变化时清理失效的选中项(已删除的行)
watch(() => props.data, () => {
  const key_set = new Set(props.data.map(get_row_key))
  selected_keys.value = selected_keys.value.filter(k => key_set.has(k))
}, { deep: true })

// fixed 列的 sticky 偏移样式(横向固定)
const col_styles = computed<Record<string, any>[]>(() => {
  const cols = render_columns.value
  const styles: Record<string, any>[] = []
  let left_acc = 0
  // 右固定列从右累计偏移
  const right_offsets: Record<number, number> = {}
  let right_acc = 0
  for (let i = cols.length - 1; i >= 0; i--) {
    if (cols[i].fixed === 'right') {
      right_offsets[i] = right_acc
      right_acc += to_px(cols[i].width)
    }
  }
  cols.forEach((col, i) => {
    const style: Record<string, any> = {}
    if (col.width != null) style.width = typeof col.width === 'number' ? `${col.width}px` : col.width
    if (col.minWidth != null) style.minWidth = typeof col.minWidth === 'number' ? `${col.minWidth}px` : col.minWidth
    if (col.fixed === 'left') {
      style.position = 'sticky'
      style.left = `${left_acc}px`
      left_acc += to_px(col.width)
    } else if (col.fixed === 'right') {
      style.position = 'sticky'
      style.right = `${right_offsets[i] || 0}px`
    }
    styles.push(style)
  })
  return styles
})

const fixed_class = (col: TableColumn) => {
  if (col.fixed === 'left') return 'is-fixed-left'
  if (col.fixed === 'right') return 'is-fixed-right'
  return ''
}

// height 模式:wrap 限高纵向滚动,表头 sticky
const wrap_style = computed(() => {
  if (props.height == null) return {}
  const h = typeof props.height === 'number' ? `${props.height}px` : props.height
  return { maxHeight: h, overflowY: 'auto' as const }
})
</script>

<template>
  <div
    class="kp-table"
    :class="[
      `kp-table--${color}`,
      `kp-table--${size}`,
      { 'is-bordered': bordered, 'is-stripe': stripe, 'has-height': height != null }
    ]"
  >
    <div class="kp-table__wrap" :style="wrap_style">
      <table class="kp-table__table">
        <thead>
          <tr>
            <th
              v-for="(col, i) in render_columns"
              :key="col.key"
              :class="[`kp-table__cell--${col.align || 'left'}`, fixed_class(col)]"
              :style="col_styles[i]"
            >
              <!-- 选择列表头:全选 -->
              <Checkbox
                v-if="col.key === '__selection'"
                :modelValue="is_all_selected"
                :indeterminate="is_indeterminate"
                @change="toggle_all"
              />
              <div
                v-else
                class="kp-table__th-inner"
                :class="{ 'is-sortable': col.sortable }"
                @click="handle_sort(col)"
              >
                <slot :name="`header-${col.key}`" :column="col">{{ col.label }}</slot>
                <span v-if="col.sortable" class="kp-table__sort">
                  <span class="kp-table__sort-arrow" :class="{ 'is-active': sort_key === col.key && sort_order === 'asc' }">▲</span>
                  <span class="kp-table__sort-arrow" :class="{ 'is-active': sort_key === col.key && sort_order === 'desc' }">▼</span>
                </span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, index) in sorted_data"
            :key="get_row_key(row)"
            class="kp-table__row"
            :class="{ 'is-selected': is_selected(row) }"
            @click="emit('row-click', row, index, $event)"
          >
            <td
              v-for="(col, i) in render_columns"
              :key="col.key"
              :class="[`kp-table__cell--${col.align || 'left'}`, fixed_class(col), { 'is-ellipsis': col.ellipsis }]"
              :style="col_styles[i]"
              @click="col.key === '__selection' ? $event.stopPropagation() : emit('cell-click', row, col, $event)"
            >
              <Checkbox
                v-if="col.key === '__selection'"
                :modelValue="is_selected(row)"
                @change="toggle_row(row)"
              />
              <slot
                v-else
                :name="`cell-${col.key}`"
                :row="row"
                :column="col"
                :index="index"
              >{{ row[col.key] }}</slot>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 空状态 -->
      <div v-if="!loading && !data.length" class="kp-table__empty">
        <slot name="empty">{{ emptyText }}</slot>
      </div>
    </div>

    <!-- 加载遮罩 -->
    <div v-if="loading" class="kp-table__loading">
      <span class="kp-table__loading-ring" />
    </div>
  </div>
</template>

<style scoped>
.kp-table {
  position: relative;
  width: 100%;
  font-family: var(--font-mono);
}

/* 颜色变量 */
.kp-table--cyan    { --kp-c: var(--neon-cyan);    --kp-c-glow: var(--glow-cyan);    --kp-c-fill: var(--cyan-fill-weak); }
.kp-table--magenta { --kp-c: var(--neon-magenta); --kp-c-glow: var(--glow-magenta); --kp-c-fill: var(--magenta-fill-weak); }
.kp-table--green   { --kp-c: var(--neon-green);   --kp-c-glow: var(--glow-green);   --kp-c-fill: var(--green-fill-weak); }
.kp-table--yellow  { --kp-c: var(--neon-yellow);  --kp-c-glow: var(--glow-yellow);  --kp-c-fill: var(--yellow-fill-weak); }

.kp-table__wrap {
  position: relative;
  overflow-x: auto;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  scrollbar-width: thin;
  scrollbar-color: var(--kp-c-fill) transparent;
}
.kp-table__wrap::-webkit-scrollbar { height: 8px; }
.kp-table__wrap::-webkit-scrollbar-thumb { background: var(--cyan-fill-strong); border-radius: 4px; }

.kp-table__table {
  width: 100%;
  border-collapse: collapse;
}

/* ========== 表头:终端风 ========== */
.kp-table__table thead th {
  padding: 10px 12px;
  background: var(--bg-elevated);
  border-bottom: 1px solid var(--kp-c);
  box-shadow: inset 0 -1px 0 var(--kp-c), 0 0 8px var(--kp-c-fill);
  color: var(--kp-c);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  text-align: left;
  white-space: nowrap;
  z-index: 2;
}
/* height 模式:表头纵向 sticky */
.kp-table.has-height .kp-table__table thead th {
  position: sticky;
  top: 0;
}

.kp-table__th-inner {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.kp-table__th-inner.is-sortable {
  cursor: pointer;
  transition: color var(--transition-fast);
}
.kp-table__th-inner.is-sortable:hover {
  color: var(--text-primary);
  text-shadow: none;
}

/* 排序箭头 */
.kp-table__sort {
  display: inline-flex;
  flex-direction: column;
  font-size: 8px;
  line-height: 1;
  gap: 1px;
}
.kp-table__sort-arrow {
  color: var(--text-muted);
  transition: color var(--transition-fast);
}
.kp-table__sort-arrow.is-active {
  color: var(--kp-c);
  text-shadow: 0 0 4px var(--kp-c);
}

/* ========== 单元格 ========== */
.kp-table__table tbody td {
  padding: 9px 12px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-secondary);
  font-size: 13px;
  vertical-align: middle;
}
.kp-table__table tbody tr:last-child td {
  border-bottom: none;
}
.kp-table__table tbody td.is-ellipsis {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 对齐 */
.kp-table__cell--center { text-align: center; }
.kp-table__cell--right { text-align: right; }

/* ========== 尺寸 ========== */
.kp-table--sm thead th { padding: 7px 10px; font-size: 11px; }
.kp-table--sm tbody td { padding: 6px 10px; font-size: 12px; }
.kp-table--lg thead th { padding: 12px 14px; font-size: 13px; }
.kp-table--lg tbody td { padding: 12px 14px; font-size: 14px; }

/* ========== 边框模式 ========== */
.kp-table.is-bordered .kp-table__table tbody td {
  border-right: 1px solid var(--border-color);
}
.kp-table.is-bordered .kp-table__table tbody td:last-child {
  border-right: none;
}

/* ========== 斑马纹 ========== */
.kp-table.is-stripe .kp-table__table tbody tr:nth-child(even):not(.is-selected) td {
  background: var(--cyan-fill-weak);
}

/* ========== 行交互 ========== */
.kp-table__row {
  transition: background var(--transition-fast);
}
.kp-table__row:hover td {
  background: var(--kp-c-fill);
}
.kp-table__row.is-selected td {
  background: var(--cyan-fill);
  color: var(--text-primary);
}

/* ========== 固定列:不透明背景 + 边框区分 ========== */
.kp-table__table thead th.is-fixed-left,
.kp-table__table thead th.is-fixed-right {
  z-index: 4;
}
.kp-table__table tbody td.is-fixed-left,
.kp-table__table tbody td.is-fixed-right {
  z-index: 3;
  background: var(--bg-panel);
}
/* 固定列 hover/选中态同步(覆盖默认) */
.kp-table__row:hover td.is-fixed-left,
.kp-table__row:hover td.is-fixed-right {
  background: var(--bg-elevated);
}
.kp-table__row.is-selected td.is-fixed-left,
.kp-table__row.is-selected td.is-fixed-right {
  background: var(--cyan-fill-strong);
}
/* 固定列边缘分隔线 */
.kp-table__table td.is-fixed-left,
.kp-table__table th.is-fixed-left {
  border-right: 1px solid var(--border-bright);
}
.kp-table__table td.is-fixed-right,
.kp-table__table th.is-fixed-right {
  border-left: 1px solid var(--border-bright);
}

/* ========== 空状态 ========== */
.kp-table__empty {
  padding: var(--space-xl);
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
  letter-spacing: 1px;
}

/* ========== 加载遮罩 ========== */
.kp-table__loading {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--mask-bg);
  backdrop-filter: blur(2px);
  border-radius: var(--radius-md);
}
.kp-table__loading-ring {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid transparent;
  border-top-color: var(--kp-c);
  border-right-color: var(--kp-c);
  box-shadow: var(--kp-c-glow);
  animation: kp-spin 0.7s linear infinite;
}
</style>
