# 外来人员访问预约管理系统

后勤管理中的外来人员访问预约小程序，支持访客在线预约、管理员审批、签到签退、数据统计等功能。完全独立部署，不依赖任何第三方平台。

## 技术栈

- **前端**: React 19 + TypeScript + Vite 7 + Tailwind CSS v4 + React Router 6
- **后端**: NestJS 10 + TypeScript + Drizzle ORM 0.44
- **数据库**: PostgreSQL 14+
- **运行环境**: Node.js >= 22
- **部署**: Docker 多阶段构建 / docker-compose / Railway

## 功能特性

### 访客端
- 在线填写预约信息（姓名、身份证、手机号、被访人、来访时间、事由、随行人数）
- 提交后生成预约凭证（含预约编号、二维码占位）
- 支持打印凭证

### 管理端
- **预约审批**: 待审核列表、通过/拒绝（需填写原因）
- **访问记录**: 全量记录查询、多条件筛选、签到/签退
- **数据统计**: 今日/本月访问量、审批通过率、平均访问时长、访问趋势图、事由分布、被访人排行
- **系统设置**: 访问规则配置（每日上限、时间范围、随行人数、提前天数）、被访人管理（增删改查、启用/停用）

## 快速开始

### 方式一：Docker Compose（推荐，一键启动）

```bash
# 1. 进入项目目录
cd visitor-appointment

# 2. 启动（自动构建 + PostgreSQL + 应用）
docker-compose up -d

# 3. 访问
# 前端: http://localhost:3000
# 管理端: http://localhost:3000/admin
# 数据库初始化自动执行（含5条示例被访人 + 默认规则）

# 4. 查看日志
docker-compose logs -f app

# 5. 停止
docker-compose down
```

### 方式二：本地开发（需 Node.js 22+ 和 PostgreSQL）

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env，修改 DATABASE_URL 为你的 PostgreSQL 连接串

# 3. 初始化数据库
# 在 PostgreSQL 中执行 init.sql
psql -U postgres -d visitor_appointment -f init.sql

# 4. 启动开发服务（前端 + 后端同时启动）
npm run dev
# 前端: http://localhost:5173
# 后端 API: http://localhost:3000/api

# 5. 生产构建
npm run build
npm start
```

### 方式三：Railway 在线部署

1. 将代码推送到 GitHub 仓库
2. 在 Railway 新建项目，选择 "Deploy from GitHub repo"
3. 添加 PostgreSQL 服务（Railway → New → Database → PostgreSQL）
4. 配置应用服务：
   - **Root Directory**: 留空（仓库根目录）
   - **Build Type**: Dockerfile
   - **Dockerfile Path**: Dockerfile
   - **环境变量**: `DATABASE_URL` = PostgreSQL 服务的连接串（Railway 会自动注入 `${{Postgres.DATABASE_URL}}`）
5. 部署完成后，在 PostgreSQL 服务中执行 init.sql 初始化表结构
6. 访问 Railway 分配的域名即可

## 项目结构

```
visitor-appointment/
├── client/                    # 前端源码
│   ├── index.html             # HTML 入口
│   └── src/
│       ├── main.tsx           # React 入口
│       ├── App.tsx            # 路由配置
│       ├── index.css          # 全局样式（Tailwind）
│       ├── api/               # API 层（axios 封装）
│       ├── components/        # 通用组件（UI 组件库 + Layout）
│       └── pages/             # 页面组件
│           ├── Appointment.tsx    # 访客预约页
│           ├── Credential.tsx     # 预约凭证页
│           ├── NotFound.tsx       # 404 页
│           └── admin/             # 管理端页面
│               ├── Approvals.tsx  # 预约审批
│               ├── Records.tsx    # 访问记录
│               ├── Statistics.tsx # 数据统计
│               └── Settings.tsx   # 系统设置
├── server/                    # 后端源码
│   ├── bootstrap.ts           # 应用入口
│   ├── app.module.ts          # 根模块
│   ├── database/              # 数据库模块（Drizzle 表定义）
│   ├── common/                # 通用模块（异常过滤器、常量、接口）
│   └── modules/               # 业务模块
│       ├── appointment/       # 预约模块（访客端 + 管理端）
│       ├── visitee/           # 被访人模块
│       ├── visit-rule/        # 访问规则模块
│       ├── statistics/        # 统计模块
│       └── view/              # 视图模块（SPA 路由 fallback）
├── shared/                    # 前后端共享类型定义
│   ├── types.ts
│   ├── appointment.ts
│   ├── visitee.ts
│   ├── visit-rule.ts
│   └── statistics.ts
├── init.sql                   # 数据库初始化脚本（建表 + 种子数据）
├── Dockerfile                 # 多阶段构建 Dockerfile
├── docker-compose.yml         # docker-compose 配置（含 PostgreSQL）
├── package.json               # 项目依赖和脚本
├── tsconfig.json              # TypeScript 基础配置
├── tsconfig.client.json       # 前端 TypeScript 配置
├── tsconfig.server.json       # 后端 TypeScript 配置
├── vite.config.ts             # Vite 配置
├── tailwind.config.ts         # Tailwind CSS 配置
├── postcss.config.js          # PostCSS 配置
├── nest-cli.json              # NestJS CLI 配置
├── drizzle.config.ts          # Drizzle ORM 配置
├── .env.example               # 环境变量模板
├── .dockerignore              # Docker 忽略文件
└── README.md                  # 项目说明文档
```

## API 接口

### 访客端
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/appointments | 创建预约 |
| GET | /api/appointments/query | 查询预约（按编号+手机号） |
| GET | /api/appointments/:id/credential | 获取预约凭证 |
| GET | /api/visitees/options | 获取被访人选项列表 |
| GET | /api/visit-rules | 获取访问规则 |

### 管理端
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/admin/appointments | 预约列表（分页+筛选） |
| GET | /api/admin/appointments/:id | 预约详情 |
| PUT | /api/admin/appointments/:id/approve | 审批（通过/拒绝） |
| PUT | /api/admin/appointments/:id/check-in | 签到 |
| PUT | /api/admin/appointments/:id/check-out | 签退 |
| GET | /api/admin/visitees | 被访人列表 |
| POST | /api/admin/visitees | 添加被访人 |
| PUT | /api/admin/visitees/:id | 更新被访人 |
| DELETE | /api/admin/visitees/:id | 删除被访人 |
| GET | /api/admin/visit-rules | 获取访问规则 |
| PUT | /api/admin/visit-rules | 更新访问规则 |
| GET | /api/admin/statistics/overview | 统计概览 |
| GET | /api/admin/statistics/visit-trend | 访问趋势 |
| GET | /api/admin/statistics/purpose-distribution | 事由分布 |
| GET | /api/admin/statistics/top-visitees | 被访人排行 |

## 数据库表结构

### visitee（被访人表）
- id, name, department, phone, status, created_at, updated_at

### visit_rule（访问规则表）
- id, daily_max_visitors, visit_start_time, visit_end_time, max_companions, max_advance_days, created_at, updated_at

### appointment（预约表）
- id, appointment_no, visitor_name, id_card, phone, visitee_id, purpose, expected_visit_time, companion_count, status, reject_reason, actual_arrival_time, actual_leave_time, approver, approve_time, created_at, updated_at

## 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| DATABASE_URL | PostgreSQL 连接串 | - |
| SERVER_PORT | 服务端口 | 3000 |
| SERVER_HOST | 监听地址 | 0.0.0.0 |
| NODE_ENV | 运行环境 | development |
| VITE_API_BASE_URL | 前端 API 基础路径 | /api |

## 常见问题

### 1. 启动后页面空白？
检查 dist/client/index.html 是否存在。生产环境需要先执行 `npm run build` 构建前端。

### 2. 数据库连接失败？
确认 DATABASE_URL 格式正确：`postgresql://用户名:密码@主机:端口/数据库名`。Docker Compose 模式下会自动配置。

### 3. Railway 部署失败？
- 确保 Build Type 选择 **Dockerfile**，不是默认的 Nixpacks
- Root Directory 留空，Dockerfile Path 填 `Dockerfile`
- 确保添加了 PostgreSQL 服务并配置了 DATABASE_URL 环境变量
- 部署后在 PostgreSQL 中执行 init.sql 初始化表

### 4. 如何重置数据库？
```bash
docker-compose down -v   # 删除数据卷
docker-compose up -d     # 重新启动并自动初始化
```

## License

MIT
