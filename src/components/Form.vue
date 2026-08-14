<script lang="ts">
export type FormTrigger = 'blur' | 'change'

// 校验规则
export interface FormRule {
  required?: boolean
  type?: 'string' | 'number' | 'email' | 'url'
  pattern?: RegExp
  min?: number
  max?: number
  len?: number
  message?: string
  trigger?: FormTrigger
  validator?: (value: any, model: Record<string, any>) => boolean | string | Promise<boolean | string>
}

// FormItem 向 Form 注册的校验接口
export interface FormItemApi {
  validate: (trigger?: FormTrigger, force?: boolean) => Promise<true | string>
  reset: () => void
  clear: () => void
}

// Form 向 FormItem 注入的上下文
export interface FormCtx {
  model: ComputedRef<Record<string, any>>
  rules: ComputedRef<Record<string, FormRule[]>>
  disabled: ComputedRef<boolean>
  color: ComputedRef<string>
  label_width: ComputedRef<string | number | undefined>
  label_position: ComputedRef<string>
  inline: ComputedRef<boolean>
  register_item: (prop: string, api: FormItemApi) => void
  unregister_item: (prop: string) => void
}
</script>

<script setup lang="ts">
import { computed, provide, watch, onMounted, type ComputedRef } from 'vue'

// 赛博朋克表单:数据聚合 + 轻量校验,自研规则引擎,不引入外部依赖
interface Props {
  model: Record<string, any>
  rules?: Record<string, FormRule[]>
  labelWidth?: string | number
  labelPosition?: 'left' | 'top' | 'right'
  inline?: boolean
  disabled?: boolean
  color?: 'cyan' | 'magenta' | 'green' | 'yellow'
}

const props = withDefaults(defineProps<Props>(), {
  rules: () => ({}),
  labelWidth: undefined,
  labelPosition: 'left',
  inline: false,
  disabled: false,
  color: 'cyan'
})

// 字段 -> FormItem 校验接口
const field_items = new Map<string, FormItemApi>()
const register_item = (prop: string, api: FormItemApi) => field_items.set(prop, api)
const unregister_item = (prop: string) => field_items.delete(prop)

// 初始 model 快照,用于 reset_fields 恢复
let initial_model: Record<string, any>
onMounted(() => { initial_model = JSON.parse(JSON.stringify(props.model)) })

// model 变化触发 change 校验(是否实时校验由 FormItem 内部按交互状态判断)
watch(() => props.model, () => {
  field_items.forEach(api => api.validate('change'))
}, { deep: true })

// 全量校验:遍历所有字段,force=true 无视交互状态
const validate = async (): Promise<{ valid: boolean; errors: Record<string, string> }> => {
  const errors: Record<string, string> = {}
  let valid = true
  for (const [field, api] of field_items) {
    const result = await api.validate(undefined, true)
    if (result !== true) {
      valid = false
      errors[field] = result
    }
  }
  return { valid, errors }
}

const validate_field = async (field: string): Promise<boolean> => {
  const api = field_items.get(field)
  if (!api) return true
  return (await api.validate(undefined, true)) === true
}

// 重置:恢复初始值 + 清校验状态
const reset_fields = () => {
  if (initial_model) {
    Object.assign(props.model, JSON.parse(JSON.stringify(initial_model)))
  }
  field_items.forEach(api => api.reset())
}

const clear_validate = (field?: string) => {
  if (field) field_items.get(field)?.clear()
  else field_items.forEach(api => api.clear())
}

defineExpose({ validate, validate_field, reset_fields, clear_validate })

provide('kp-form', {
  model: computed(() => props.model),
  rules: computed(() => props.rules),
  disabled: computed(() => props.disabled),
  color: computed(() => props.color),
  label_width: computed(() => props.labelWidth),
  label_position: computed(() => props.labelPosition),
  inline: computed(() => props.inline),
  register_item,
  unregister_item
} as FormCtx)
</script>

<template>
  <form
    class="kp-form"
    :class="[
      `kp-form--${color}`,
      { 'kp-form--inline': inline, 'is-disabled': disabled }
    ]"
    @submit.prevent
  >
    <slot />
  </form>
</template>

<style scoped>
.kp-form {
  font-family: var(--font-mono);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}
.kp-form--inline {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-lg);
}

/* 颜色变量(子组件 FormItem 继承) */
.kp-form--cyan    { --kp-c: var(--neon-cyan);    --kp-c-glow: var(--glow-cyan);    --kp-c-fill: var(--cyan-fill-weak); }
.kp-form--magenta { --kp-c: var(--neon-magenta); --kp-c-glow: var(--glow-magenta); --kp-c-fill: var(--magenta-fill-weak); }
.kp-form--green   { --kp-c: var(--neon-green);   --kp-c-glow: var(--glow-green);   --kp-c-fill: var(--green-fill-weak); }
.kp-form--yellow  { --kp-c: var(--neon-yellow);  --kp-c-glow: var(--glow-yellow);  --kp-c-fill: var(--yellow-fill-weak); }

.kp-form.is-disabled {
  opacity: 0.5;
  pointer-events: none;
}
</style>
