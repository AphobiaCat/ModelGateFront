<template>
  <div class="auth-page">
    <div class="auth-bg" />
    <div class="auth-panel">
      <div class="brand">
        <el-icon :size="36" color="#4f46e5"><Connection /></el-icon>
        <div>
          <h1>ModelGate</h1>
          <p>模型网关控制台</p>
        </div>
      </div>
      <el-card class="auth-card" shadow="never">
        <slot />
      </el-card>
      <p v-if="$slots.footer" class="auth-footer">
        <slot name="footer" />
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Connection } from '@element-plus/icons-vue'
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 24px;
}

.auth-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 20%, rgba(79, 70, 229, 0.18), transparent 40%),
    radial-gradient(circle at 80% 70%, rgba(14, 165, 233, 0.15), transparent 35%),
    linear-gradient(135deg, #eef2ff 0%, #f8fafc 50%, #ecfeff 100%);
}

.auth-panel {
  position: relative;
  width: 100%;
  max-width: 420px;
  z-index: 1;
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
}

.brand h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #0f172a;
}

.brand p {
  margin: 4px 0 0;
  font-size: 0.875rem;
  color: #64748b;
}

.auth-card {
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: var(--mg-card-shadow);
}

.auth-card :deep(.el-card__body) {
  padding: 28px 28px 8px;
}

.auth-footer {
  text-align: center;
  margin-top: 20px;
  font-size: 0.875rem;
  color: #64748b;
}
</style>
