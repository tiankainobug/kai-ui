<script setup lang="ts">
import { inject, ref, computed, onMounted, onUnmounted } from 'vue'
import type { FormRule, FormCtx, FormTrigger } from './Form.vue'

// 赛博朋克表单项:标签 + 控件插槽 + 校验信息,通过 inject 接入 Form
interface Props {
  prop?: string
  label?: string
  required?: boolean
  rules?: FormRule[]
  labelWidth?: string | number
  showMessage?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  prop: '',
  label: '',
  required: false,
  rules: () => [],
  labelWidth: undefined,
  showMessage: true
})

const ctx = inject<FormCtx | undefined>('kp-form', undefined)

const error_msg = ref('')
// 是否已交互(失焦)过:控制 change 实时校验时机,避免初始/程序设值就报错
const validated = ref(false)

// 合并 form 级与 item 级规则(item 级追加在后)
const all_rules = computed<FormRule[]>(() => {
  if (!ctx || !props.prop) return props.rules
  return [...(ctx.rules.value[props.prop] || []), ...props.rules]
})

const is_required = computed(() => props.required || all_rules.value.some(r => r.required))
const is_error = computed(() => !!error_msg.value)
const color = computed(() => ctx?.color.value || 'cyan')
const label_position = computed(() => ctx?.label_position.value || 'left')
const is_inline = computed(() => !!ctx?.inline.value)

// label 宽度:item 优先,回退 form
const label_style = computed(() => {
  const lw = props.labelWidth ?? ctx?.label_width.value
  if (label_position.value === 'top' || !lw) return {}
  return { width: typeof lw === 'number' ? `${lw}px` : lw }
})

// 单值校验:按规则顺序,首条失败即返回错误信息
const check_value = async (value: any, rules: FormRule[], model: Record<string, any>): Promise<true | string> => {
  for (const rule of rules) {
    if (rule.required) {
      const empty = value == null || value === '' || (Array.isArray(value) && value.length === 0)
      if (empty) return rule.message || '该项为必填'
    }
    // 非空才做格式/范围校验,允许空值跳过可选字段的格式检查
    if (value !== '' && value != null) {
      if (rule.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value)))
        return rule.message || '邮箱格式不正确'
      if (rule.type === 'url' && !/^https?:\/\/.+/.test(String(value)))
        return rule.message || 'URL 格式不正确'
      if (rule.type === 'number' && isNaN(Number(value)))
        return rule.message || '必须为数字'
      if (rule.pattern && !rule.pattern.test(String(value)))
        return rule.message || '格式不正确'
      // min/max:number 比较数值,string 比较长度
      if (rule.min != null) {
        const v = rule.type === 'number' ? Number(value) : String(value).length
        if (v < rule.min) return rule.message || (rule.type === 'number' ? `不能小于 ${rule.min}` : `至少 ${rule.min} 个字符`)
      }
      if (rule.max != null) {
        const v = rule.type === 'number' ? Number(value) : String(value).length
        if (v > rule.max) return rule.message || (rule.type === 'number' ? `不能大于 ${rule.max}` : `最多 ${rule.max} 个字符`)
      }
      if (rule.len != null && String(value).length !== rule.len)
        return rule.message || `长度必须为 ${rule.len}`
    }
    // 自定义校验:返回 false/字符串/Promise
    if (rule.validator) {
      const res = await rule.validator(value, model)
      if (res === false) return rule.message || '校验未通过'
      if (typeof res === 'string') return res
    }
  }
  return true
}

const validate = async (trigger?: FormTrigger, force = false): Promise<true | string> => {
  if (!props.prop || !ctx) return true
  // change 触发:未交互过且非强制时跳过
  if (trigger === 'change' && !validated.value && !force) return true
  validated.value = true
  const rules = trigger ? all_rules.value.filter(r => !r.trigger || r.trigger === trigger) : all_rules.value
  if (rules.length === 0) return true
  const value = ctx.model.value[props.prop]
  const result = await check_value(value, rules, ctx.model.value)
  error_msg.value = result === true ? '' : result
  return result
}

const reset = () => { error_msg.value = ''; validated.value = false }
const clear = () => { error_msg.value = ''; validated.value = false }

// 聚焦即标记已交互:之后 change 才实时校验,避免初始/程序设值就报错
const handle_focus = () => { validated.value = true }
// 失焦触发 blur 校验(focusout 冒泡,无需控件配合事件)
const handle_blur = () => { validate('blur') }

onMounted(() => {
  if (ctx && props.prop) ctx.register_item(props.prop, { validate, reset, clear })
})
onUnmounted(() => {
  if (ctx && props.prop) ctx.unregister_item(props.prop)
})
</script>

<template>
  <div
    class="kp-form-item"
    :class="[
      `kp-form-item--${color}`,
      `kp-form-item--lp-${label_position}`,
      { 'is-error': is_error, 'is-required': is_required, 'is-inline': is_inline }
    ]"
    @focusin="handle_focus"
    @focusout="handle_blur"
  >
    <label v-if="label" class="kp-form-item__label" :style="label_style">
      <span v-if="is_required" class="kp-form-item__star">*</span>
      <span class="kp-form-item__label-text">{{ label }}</span>
    </label>
    <div class="kp-form-item__content">
      <slot />
      <transition name="kp-form-error">
        <p v-if="error_msg && showMessage" class="kp-form-item__error">&gt; ERROR: {{ error_msg }}</p>
      </transition>
    </div>
  </div>
</template>

<style scoped>
.kp-form-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
}
.kp-form-item.is-inline {
  display: inline-flex;
}
/* label 顶部 */
.kp-form-item--lp-top {
  flex-direction: column;
  gap: var(--space-xs);
}
/* label 右对齐 */
.kp-form-item--lp-right .kp-form-item__label {
  justify-content: flex-end;
  text-align: right;
}

.kp-form-item__label {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
  padding-top: 9px; /* 对齐 md 控件垂直中心 */
  font-size: 13px;
  color: var(--text-secondary);
  letter-spacing: 1px;
  white-space: nowrap;
}
.kp-form-item--lp-top .kp-form-item__label {
  padding-top: 0;
}
.kp-form-item__star {
  color: var(--neon-red);
  text-shadow: 0 0 6px var(--neon-red);
  font-weight: bold;
}

.kp-form-item__content {
  flex: 1;
  min-width: 0;
  position: relative;
  border-radius: var(--radius-sm);
  transition: box-shadow var(--transition-fast);
}

/* 错误态:content 外发光红环提示 */
.kp-form-item.is-error .kp-form-item__content {
  box-shadow: 0 0 0 1px var(--neon-red), 0 0 10px var(--red-fill-strong);
}

.kp-form-item__error {
  margin-top: 4px;
  font-size: var(--font-size-xs);
  color: var(--neon-red);
  text-shadow: 0 0 6px var(--red-half);
  letter-spacing: 1px;
  animation: kp-pulse 2s ease-in-out infinite;
}

/* 错误信息进出过渡 */
.kp-form-error-enter-active,
.kp-form-error-leave-active {
  transition: opacity var(--transition-fast), transform var(--transition-fast);
}
.kp-form-error-enter-from,
.kp-form-error-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
