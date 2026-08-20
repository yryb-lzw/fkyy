# ============================================
# 访客预约管理系统 - Dockerfile（完全自包含版）
# 多阶段构建：依赖安装 → 前端构建 → 后端构建 → 生产运行
#
# 构建上下文：项目根目录（包含 client/、server/、shared/、package.json 等）
#
# Railway 配置：
#   Root Directory: （留空，仓库根目录）
#   Dockerfile Path: Dockerfile
#
# 本地构建：
#   docker build -t visitor-appointment .
# ============================================

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund

# ---------- 前端构建 ----------
FROM node:22-alpine AS client-build
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY vite.config.ts ./
COPY tailwind.config.ts ./
COPY postcss.config.js ./
COPY tsconfig.client.json ./tsconfig.json
COPY client/ ./client/
COPY shared/ ./shared/

RUN npm run build:client

# ---------- 后端构建 ----------
FROM node:22-alpine AS server-build
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY nest-cli.json ./
COPY tsconfig.server.json ./tsconfig.json
COPY drizzle.config.ts ./

COPY server/ ./server/
COPY shared/ ./shared/

RUN npm run build:server

# ---------- 生产运行 ----------
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV SERVER_HOST=0.0.0.0
ENV SERVER_PORT=3000

COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY --from=server-build /app/dist ./dist
COPY --from=client-build /app/dist/client ./dist/client

COPY init.sql ./init.sql

EXPOSE 3000

CMD ["node", "dist/server/bootstrap.js"]
