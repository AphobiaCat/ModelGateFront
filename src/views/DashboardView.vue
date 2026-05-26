<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <el-icon :size="28" color="#a5b4fc"><Connection /></el-icon>
        <span>ModelGate</span>
      </div>
      <el-menu :default-active="'keys'" class="side-menu">
        <el-menu-item index="keys">
          <el-icon><Key /></el-icon>
          <span>API Key 管理</span>
        </el-menu-item>
      </el-menu>
      <div class="sidebar-user">
        <el-avatar :size="36" class="avatar">{{ avatarText }}</el-avatar>
        <div class="user-meta">
          <strong>{{ auth.user?.username }}</strong>
          <span>ID: {{ auth.user?.user_id }}</span>
        </div>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div>
          <h1>API Key 管理</h1>
          <p>创建与管理接入 Agent 的密钥</p>
        </div>
        <el-button type="danger" plain @click="onLogout">退出登录</el-button>
      </header>

      <el-card class="content-card" shadow="never" v-loading="loading">
        <div class="toolbar">
          <el-input
            v-model="newKeyName"
            placeholder="密钥名称（可选，默认 default）"
            style="max-width: 280px"
            clearable
          />
          <el-button type="primary" :loading="creating" @click="onCreateKey">
            <el-icon class="btn-icon"><Plus /></el-icon>
            创建 API Key
          </el-button>
          <el-button :icon="Refresh" @click="loadInfo">刷新</el-button>
        </div>

        <el-table :data="apiKeys" stripe empty-text="暂无 API Key，点击上方按钮创建">
          <el-table-column prop="key_id" label="ID" width="80" />
          <el-table-column prop="name" label="名称" width="140" />
          <el-table-column label="API Key" min-width="280">
            <template #default="{ row }">
              <code class="key-text">{{ row.api_key }}</code>
              <el-button
                v-if="row.status === ApiKeyStatusActive"
                link
                type="primary"
                @click="copyKey(row.api_key)"
              >
                复制
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === ApiKeyStatusActive ? 'success' : 'info'" size="small">
                {{ row.status === ApiKeyStatusActive ? '有效' : '已撤销' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <el-popconfirm
                v-if="row.status === ApiKeyStatusActive"
                title="确定撤销该 API Key？撤销后不可恢复"
                confirm-button-text="撤销"
                cancel-button-text="取消"
                @confirm="onCancelKey(row.key_id)"
              >
                <template #reference>
                  <el-button link type="danger">撤销</el-button>
                </template>
              </el-popconfirm>
              <span v-else class="muted">—</span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </main>

    <el-dialog
      v-model="showNewKeyDialog"
      title="新 API Key 已创建"
      width="520px"
      :close-on-click-modal="false"
    >
      <el-alert
        type="warning"
        :closable="false"
        show-icon
        title="请立即复制保存，关闭后将无法再次查看完整密钥"
      />
      <div class="new-key-box">
        <code>{{ newlyCreatedKey }}</code>
        <el-button type="primary" @click="copyKey(newlyCreatedKey)">复制</el-button>
      </div>
      <template #footer>
        <el-button type="primary" @click="showNewKeyDialog = false">我已保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Connection, Key, Plus, Refresh } from '@element-plus/icons-vue'
import { cancelApiKey, createApiKey, getUserInfo } from '@/api/user'
import { ApiError } from '@/api/client'
import { ApiKeyStatusActive, type ApiKeyItem } from '@/api/types'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const loading = ref(false)
const creating = ref(false)
const apiKeys = ref<ApiKeyItem[]>([])
const newKeyName = ref('')
const showNewKeyDialog = ref(false)
const newlyCreatedKey = ref('')

const avatarText = computed(() => {
  const name = auth.user?.username || '?'
  return name.slice(0, 1).toUpperCase()
})

async function loadInfo() {
  if (!auth.token) return
  loading.value = true
  try {
    const info = await getUserInfo(auth.token)
    apiKeys.value = info.api_keys || []
    if (auth.user) {
      auth.user.user_id = info.user_id
      auth.user.username = info.username
    }
  } catch (e) {
    const msg = e instanceof ApiError ? e.message : '加载失败'
    if (msg.includes('token') || msg.includes('unauthorized')) {
      auth.logout()
      router.replace('/login')
      return
    }
    ElMessage.error(msg)
  } finally {
    loading.value = false
  }
}

async function onCreateKey() {
  if (!auth.token) return
  creating.value = true
  try {
    const name = newKeyName.value.trim()
    const res = await createApiKey(name ? { name } : {}, auth.token)
    newlyCreatedKey.value = res.api_key
    showNewKeyDialog.value = true
    newKeyName.value = ''
    ElMessage.success('API Key 创建成功')
    await loadInfo()
  } catch (e) {
    ElMessage.error(e instanceof ApiError ? e.message : '创建失败')
  } finally {
    creating.value = false
  }
}

async function onCancelKey(keyId: number) {
  if (!auth.token) return
  try {
    await cancelApiKey({ key_id: keyId }, auth.token)
    ElMessage.success('已撤销')
    await loadInfo()
  } catch (e) {
    ElMessage.error(e instanceof ApiError ? e.message : '撤销失败')
  }
}

async function copyKey(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.warning('复制失败，请手动选择复制')
  }
}

function onLogout() {
  auth.logout()
  router.replace('/login')
}

onMounted(loadInfo)
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 240px;
  background: linear-gradient(180deg, #1e1b4b 0%, #312e81 100%);
  color: #e0e7ff;
  display: flex;
  flex-direction: column;
  padding: 20px 0;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 20px 24px;
  font-size: 1.125rem;
  font-weight: 700;
}

.side-menu {
  flex: 1;
  border: none;
  background: transparent;
}

.side-menu :deep(.el-menu-item) {
  color: #c7d2fe;
  margin: 0 12px;
  border-radius: 8px;
}

.side-menu :deep(.el-menu-item.is-active) {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.avatar {
  background: #4f46e5;
  color: #fff;
  font-weight: 600;
}

.user-meta {
  display: flex;
  flex-direction: column;
  font-size: 0.8rem;
  line-height: 1.4;
}

.user-meta strong {
  color: #fff;
}

.user-meta span {
  color: #a5b4fc;
}

.main {
  flex: 1;
  padding: 28px 32px;
  overflow: auto;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.topbar h1 {
  margin: 0;
  font-size: 1.5rem;
  color: #0f172a;
}

.topbar p {
  margin: 6px 0 0;
  color: #64748b;
  font-size: 0.9rem;
}

.content-card {
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.btn-icon {
  margin-right: 4px;
}

.key-text {
  font-size: 0.85rem;
  color: #334155;
  word-break: break-all;
}

.muted {
  color: #94a3b8;
}

.new-key-box {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px dashed #cbd5e1;
}

.new-key-box code {
  flex: 1;
  word-break: break-all;
  font-size: 0.9rem;
}
</style>
