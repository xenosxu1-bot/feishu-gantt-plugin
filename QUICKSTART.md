# 快速启动指南

## 1. 安装依赖

```bash
npm install
```

## 2. 配置环境变量

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

需要配置的关键参数：
- `APP_ID`: 飞书应用ID
- `APP_SECRET`: 飞书应用密钥
- `PORT`: 服务端口（默认3000）
- `HOST`: 服务域名（需要HTTPS）

## 3. 启动服务

开发模式（支持热重载）：
```bash
npm run dev
```

生产模式：
```bash
npm start
```

## 4. 访问服务

启动成功后，可以访问：

- 前端页面: http://localhost:3000/
- API文档: http://localhost:3000/api/projects
- 健康检查: http://localhost:3000/health

## 5. 飞书配置

### 5.1 创建飞书应用

1. 访问 https://open.feishu.cn/
2. 创建企业自建应用
3. 获取 App ID 和 App Secret

### 5.2 配置权限

添加以下权限：
- im:message
- im:message:send_as_bot
- im:chat
- im:chat:readonly

### 5.3 配置事件订阅

- 请求网址: https://your-domain.com/webhook
- 订阅事件: im.message.receive_v1

### 5.4 配置机器人命令

在飞书开放平台配置机器人命令：

```
创建项目 - 创建一个新的项目
查看甘特图 - 查看项目甘特图
添加节点 - 添加项目节点
项目列表 - 查看所有项目
```

## 6. 测试功能

### 6.1 测试API

```bash
# 获取项目列表
curl http://localhost:3000/api/projects

# 创建新项目
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"测试项目","description":"这是一个测试项目"}'
```

### 6.2 测试机器人

在飞书中与机器人对话：

```
/help
/create_project 我的第一个项目
/list
```

## 7. 部署到生产环境

### 7.1 使用PM2

```bash
npm install -g pm2
pm2 start src/index.js --name gantt-plugin
pm2 save
pm2 startup
```

### 7.2 使用Docker

```bash
docker build -t feishu-gantt-plugin .
docker run -p 3000:3000 feishu-gantt-plugin
```

## 常见问题

### Q: 依赖安装失败？
A: 尝试使用国内镜像：
```bash
npm config set registry https://registry.npmmirror.com
npm install
```

### Q: 端口被占用？
A: 修改 `.env` 文件中的 `PORT` 参数

### Q: 飞书webhook验证失败？
A: 检查域名是否支持HTTPS，webhook地址是否正确配置

## 下一步

- 查看 [README.md](./README.md) 了解完整功能
- 访问前端页面查看甘特图效果
- 配置飞书应用开始使用机器人功能
