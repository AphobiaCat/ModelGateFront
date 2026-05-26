<template>
  <AuthLayout>
    <h2 class="form-title">登录</h2>
    <p class="form-desc">使用账号密码进入控制台</p>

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
          登录
        </el-button>
      </el-form-item>
    </el-form>

    <template #footer>
      还没有账号？
      <router-link to="/register">立即注册</router-link>
    </template>
  </AuthLayout>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import AuthLayout from '@/components/AuthLayout.vue'
import { login } from '@/api/user'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
})

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 32, message: '用户名长度 3-32', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
}

onMounted(() => {
  const u = route.query.username
  if (typeof u === 'string' && u) {
    form.username = u
  }
})

async function onSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const res = await login(form.username.trim(), form.password)
    auth.setSession(res.token, { user_id: res.user_id, username: res.username })
    ElMessage.success('登录成功')
    const redirect = (route.query.redirect as string) || '/dashboard'
    router.replace(redirect)
  } catch (e) {
    const msg = e instanceof ApiError ? e.message : '登录失败'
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
