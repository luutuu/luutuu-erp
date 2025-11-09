FROM node:22.18.0-alpine3.22 AS builder

WORKDIR /app

# 先复制依赖文件安装依赖，利用缓存
COPY package.json yarn.lock ./

RUN apk add --no-cache \
  build-base \
  libjpeg-turbo-dev \
  pkgconfig \
  pixman-dev \
  cairo-dev \
  pango-dev \
  python3 make g++ \
 && yarn install --frozen-lockfile --production=false

# 再复制源代码
COPY . .

# 构建应用
RUN yarn build \
  && yarn install --production --frozen-lockfile \
  && yarn autoclean --force \
  && find node_modules -name "*.md" -delete \
  && find node_modules -name "*.ts" -delete \
  && find node_modules -name "test" -type d -delete \
  && find node_modules -name "tests" -type d -delete \
  && rm -rf node_modules/.cache \
  && rm -rf dist/**/*.map \
  && apk del --purge python3 make g++ pkgconfig \
  && rm -rf /var/cache/apk/* /root/.cache

# Production stage
FROM node:22.18.0-alpine3.22

WORKDIR /app
RUN addgroup -g 1001 -S nodejs \
 && adduser -S nestjs -u 1001 -G nodejs \
 && chown -R nestjs:nodejs /app \
 && apk add --no-cache libjpeg-turbo pixman cairo pango \
 && rm -rf /var/cache/apk/*

# 从builder阶段复制必要文件
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/package.json ./
COPY --from=builder --chown=nestjs:nodejs /app/.env* ./

# 更改用户
USER nestjs

# 暴露端口
EXPOSE 3070

# 启动命令
CMD ["node", "dist/main"]
