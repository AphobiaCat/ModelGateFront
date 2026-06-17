# ModelGate 控制台

基于 **Vue 3 + Vite + Element Plus** 的管理台前端，对接 ModelGate 后端用户与 API Key 接口。

## 功能

- 用户注册（`POST /user/create`）
- 用户登录（`POST /user/login`）
- 查看账号与 API Key 列表（`GET /user/info`）
- 创建 API Key（`POST /user/api/create`）
- 撤销 API Key（`POST /user/api/cancel`）
- 配置 API Key 关联模型（`POST /user/api/config/model`，仅允许平台目录中的模型）
- 获取支持的模型列表（`GET /model/list`，可选 `keyword` 搜索）

登录后 JWT 保存在浏览器 `localStorage`，请求受保护接口时在 Header 中携带 `token`。

## 环境要求

- Node.js 18+
- 后端已启动（默认 `http://127.0.0.1:8082`，见 `ModelGate/etc/activity-manager-api.local.yaml`）

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器（http://localhost:5173）
npm run dev
```

开发模式下 Vite 会把 `/api/*` 代理到 `http://127.0.0.1:8082/*`，无需额外配置 CORS。

## 生产构建

```bash
npm run build
npm run preview
```

若前后端分离部署，构建前设置环境变量 `VITE_API_BASE` 为后端 API 根地址。

## 项目结构

```
src/
  api/          # 接口封装
  stores/       # Pinia 状态（登录态）
  router/       # 路由与鉴权守卫
  views/        # 登录 / 注册 / 控制台页面
  components/   # 公共布局组件
```
