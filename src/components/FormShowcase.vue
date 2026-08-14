<script setup lang="ts">
import { ref, reactive } from 'vue'
import Form from '@/components/Form.vue'
import FormItem from '@/components/FormItem.vue'
import Input from '@/components/Input.vue'
import Select from '@/components/Select.vue'
import Switch from '@/components/Switch.vue'
import Button from '@/components/Button.vue'
import CodeBlock from '@/components/CodeBlock.vue'
import ApiTable from '@/components/ApiTable.vue'
import { props_columns, events_columns } from '@/data/api-columns'
import type { FormRule } from '@/components/Form.vue'

const form_ref = ref()
const form_model = reactive({
  username: '',
  email: '',
  role: '',
  age: '',
  agree: false
})

// 校验规则:required / type / min-max / pattern / validator,trigger 区分 blur/change
const rules: Record<string, FormRule[]> = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 16, message: '3-16 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  age: [
    { type: 'number', message: '必须为数字', trigger: 'blur' },
    { type: 'number', min: 18, max: 120, message: '年龄 18-120', trigger: 'blur' }
  ],
  agree: [{ validator: (v: boolean) => (v ? true : '请同意协议'), trigger: 'change' }]
}

const role_options = [
  { label: '管理员', value: 'admin' },
  { label: '开发者', value: 'dev' },
  { label: '访客', value: 'guest' }
]

const result_text = ref('')
const submit = async () => {
  const { valid, errors } = await form_ref.value.validate()
  result_text.value = valid
    ? '> 校验通过 ✓ READY TO SUBMIT'
    : `> 校验失败:${Object.values(errors).join(' ; ')}`
}
const reset = () => {
  form_ref.value.reset_fields()
  result_text.value = ''
}

const form_code = `<KpForm ref="formRef" :model="model" :rules="rules" label-width="80px">
  <KpFormItem label="用户名" prop="username">
    <KpInput v-model="model.username" />
  </KpFormItem>
  <KpFormItem label="邮箱" prop="email">
    <KpInput v-model="model.email" />
  </KpFormItem>
</KpForm>

// 全量校验 / 重置
const { valid, errors } = await formRef.value.validate()
formRef.value.reset_fields()`

const form_props: Record<string, string>[] = [
  { prop: 'model', desc: '表单数据对象(Form)', type: 'Object', default: '-', options: '-' },
  { prop: 'rules', desc: '校验规则,按字段名(Form)', type: 'Record<string, FormRule[]>', default: '{}', options: '-' },
  { prop: 'labelWidth', desc: '标签宽度', type: 'String / Number', default: '-', options: '-' },
  { prop: 'labelPosition', desc: '标签位置', type: 'String', default: 'left', options: 'left / top / right' },
  { prop: 'inline', desc: '行内表单', type: 'Boolean', default: 'false', options: '-' },
  { prop: 'disabled', desc: '整体禁用(Form)', type: 'Boolean', default: 'false', options: '-' },
  { prop: 'color', desc: '主题色', type: 'String', default: 'cyan', options: 'cyan / magenta / green / yellow' },
  { prop: 'prop', desc: '字段名,对应 model 的键(FormItem)', type: 'String', default: '-', options: '-' },
  { prop: 'rules', desc: '单项规则,追加到 form 规则后(FormItem)', type: 'FormRule[]', default: '[]', options: '-' },
  { prop: 'required', desc: '必填,显示红色星号(FormItem)', type: 'Boolean', default: 'false', options: '-' },
  { prop: 'showMessage', desc: '显示错误信息(FormItem)', type: 'Boolean', default: 'true', options: '-' }
]
const form_events: Record<string, string>[] = [
  { name: 'validate', desc: '全量校验,返回 { valid, errors }', param: '() => Promise' },
  { name: 'validate_field', desc: '校验单个字段', param: '(field) => Promise<Boolean>' },
  { name: 'reset_fields', desc: '重置到初始值并清校验', param: '()' },
  { name: 'clear_validate', desc: '清校验状态', param: '(field?)' }
]
</script>

<template>
  <section class="kp-section">
    <h2 class="kp-section__title">表单 / FORM</h2>

    <div class="kp-demo">
      <!-- 基础表单:label left + 校验 -->
      <div>
        <span class="kp-label">基础 · 校验</span>
        <Form ref="form_ref" :model="form_model" :rules="rules" label-width="80px" color="cyan">
          <FormItem label="用户名" prop="username">
            <Input v-model="form_model.username" placeholder="3-16 个字符" />
          </FormItem>
          <FormItem label="邮箱" prop="email">
            <Input v-model="form_model.email" placeholder="example@kai.ui" />
          </FormItem>
          <FormItem label="角色" prop="role">
            <Select v-model="form_model.role" :options="role_options" placeholder="请选择角色" />
          </FormItem>
          <FormItem label="年龄" prop="age">
            <Input v-model="form_model.age" type="number" placeholder="选填" />
          </FormItem>
          <FormItem label="协议" prop="agree">
            <Switch v-model="form_model.agree" active_text="同意" inactive_text="拒绝" />
          </FormItem>
          <FormItem>
            <div class="form-actions">
              <Button variant="primary" @click="submit">提交校验</Button>
              <Button variant="ghost" @click="reset">重置</Button>
            </div>
          </FormItem>
        </Form>
        <p v-if="result_text" class="form-echo" :class="{ 'is-ok': result_text.includes('通过') }">{{ result_text }}</p>
      </div>

      <!-- label 顶部 -->
      <div>
        <span class="kp-label">label 顶部</span>
        <Form :model="form_model" label-position="top" color="magenta" class="form-narrow">
          <FormItem label="用户名" prop="username">
            <Input v-model="form_model.username" placeholder="用户名" />
          </FormItem>
          <FormItem label="邮箱" prop="email">
            <Input v-model="form_model.email" placeholder="邮箱" />
          </FormItem>
        </Form>
      </div>

      <!-- 行内表单 -->
      <div>
        <span class="kp-label">行内表单</span>
        <Form :model="form_model" inline color="green">
          <FormItem label="用户名" prop="username">
            <Input v-model="form_model.username" placeholder="用户名" />
          </FormItem>
          <FormItem label="角色" prop="role">
            <Select v-model="form_model.role" :options="role_options" />
          </FormItem>
        </Form>
      </div>
    </div>

    <CodeBlock :code="form_code" />

    <div class="preview__api">
      <ApiTable title="Form / FormItem Props" :columns="props_columns" :rows="form_props" />
      <ApiTable title="Form Methods" :columns="events_columns" :rows="form_events" />
    </div>
  </section>
</template>

<style scoped>
.form-narrow {
  max-width: 360px;
}
.form-actions {
  display: flex;
  gap: var(--space-sm);
}
.form-echo {
  margin-top: var(--space-sm);
  font-size: 12px;
  color: var(--neon-red);
  letter-spacing: 1px;
  text-shadow: 0 0 6px var(--red-half);
}
.form-echo.is-ok {
  color: var(--neon-green);
  text-shadow: 0 0 6px var(--green-half);
}
</style>
