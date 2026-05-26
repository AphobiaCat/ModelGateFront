<template>
  <AuthLayout>
    <h2 class="form-title">注册</h2>
    <p class="form-desc">创建 ModelGate 平台账号</p>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      @submit.prevent="onSubmit"
    >
      <el-form-item label="用户名" prop="username">
        <el-input
          v-model="form.username"
          placeholder="3-32 位字母、数字或下划线"
          size="large"
          clearable
        />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="至少 6 位"
          size="large"
          show-password
        />
      </el-form-item>
      <el-form-item label="确认密码" prop="confirm">
        <el-input
          v-model="form.confirm"
          type="password"
          placeholder="再次输入密码"
          size="large"
          show-password
          @keyup.enter="onSubmit"
        />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          size="large"
          class="submit-btn"
          :loading="loading"
          @click="onSubmit"
        >
          注册
        </el-button>
      </el-form-item>
    </el-form>

    <template #footer>
      已有账号？
      <router-link to="/login">去登录</router-link>
    </template>
  </AuthLayout>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import AuthLayout from '@/components/AuthLayout.vue'
import { createUser } from '@/api/user'
import { ApiError } from '@/api/client'

const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
  confirm: '',
})

const validateConfirm = (_rule: unknown, value: string, callback: (e?: Error) => void) => {
  if (value !== form.password) {
    callback(new Error('两次密码不一致'))
  } else {
    callback()
  }
}

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '仅支持字母、数字和下划线', trigger: 'blur' },
    { min: 3, max: 32, message: '用户名长度 3-32', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
  confirm: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirm, trigger: 'blur' },
  ],
}

async function onSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await createUser({
      username: form.username.trim(),
      password: form.password,
    })
    ElMessage.success('注册成功，请登录')
    router.push({ name: 'login', query: { username: form.username.trim() } })
  } catch (e) {
    const msg = e instanceof ApiError ? e.message : '注册失败'
    ElMessage.error(msg)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-title {
  margin: 0 0 6px;
  font-size: 1.25rem;
  color: #0f172a;
}

.form-desc {
  margin: 0 0 20px;
  font-size: 0.875rem;
  color: #64748b;
}

.submit-btn {
  width: 100%;
  margin-top: 4px;
}
</style>
