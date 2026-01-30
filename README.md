# SaaS化智能工单平台

基于多租户架构的SaaS化智能工单管理平台，支持模块化业务功能和订阅计费模式。

## 项目结构

```
saas-platform/
├── backend/                 # 后端服务 (Node.js + Fastify + PostgreSQL)
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   ├── controllers/    # 控制器
│   │   ├── middleware/     # 中间件
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由定义
│   │   ├── services/       # 业务逻辑
│   │   └── utils/          # 工具函数
│   ├── prisma/             # 数据库模式定义
│   ├── package.json
│   └── Dockerfile
├── frontend/               # 前端应用 (Next.js + React)
│   ├── src/
│   │   ├── components/     # 组件
│   │   ├── pages/          # 页面
│   │   ├── hooks/          # 自定义Hooks
│   │   ├── stores/         # 状态管理
│   │   └── utils/          # 工具函数
│   ├── package.json
│   └── Dockerfile
├── infrastructure/         # 基础设施配置
│   ├── docker-compose.yml  # Docker Compose配置
│   ├── kong/              # API网关配置
│   └── init-scripts/      # 数据库初始化脚本
└── docs/                  # 文档
```

## 技术栈

### 后端
- **框架**: Node.js + Fastify
- **数据库**: PostgreSQL (多租户Schema隔离)
- **ORM**: Prisma
- **缓存**: Redis
- **认证**: JWT
- **API网关**: Kong

### 前端
- **框架**: Next.js 14
- **UI库**: Tailwind CSS
- **状态管理**: Zustand
- **图标**: Heroicons

### 基础设施
- **容器化**: Docker + Docker Compose
- **编排**: Kubernetes (待实现)
- **CI/CD**: GitHub Actions (待实现)
- **监控**: Prometheus + Grafana (待实现)

## 多租户架构

本平台采用Schema级别的多租户隔离：

1. 每个租户拥有独立的数据库Schema
2. 通过中间件动态切换Schema
3. 租户标识可通过子域名、请求头或JWT Token获取

## 模块化设计

平台支持以下模块化业务功能：
- 平台管理
- 租户管理
- 订阅计费
- 生产管理
- 产品管理
- 销售管理
- 质检管理
- 仓库管理
- 财务管理
- 外协管理

## 快速开始

### 环境要求
- Docker
- Docker Compose

### 启动项目

```bash
# 克隆项目
git clone <repository-url>
cd saas-platform

# 启动服务
cd infrastructure
docker-compose up -d

# 初始化数据库
docker-compose exec backend npx prisma migrate dev
```

### 访问服务

- 前端应用: http://localhost:3001
- API网关: http://localhost:8000
- Kong Admin: http://localhost:8001
- PostgreSQL: http://localhost:5432
- Redis: http://localhost:6379

## 开发指南

### 后端开发

```bash
# 进入后端目录
cd backend

# 安装依赖
npm install

# 运行开发服务器
npm run dev
```

### 前端开发

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 运行开发服务器
npm run dev
```

## API文档

API文档将在 `/api/docs` 路径下提供（待实现）。

## 部署

生产环境部署指南将在后续版本中提供。

## 许可证

MIT License