# Feishu Gantt Plugin · 飞书甘特图插件

[English](README.md) · **简体中文**

飞书项目管理插件，使用甘特图展示项目阶段、时间线和里程碑，支持机器人和消息卡片交互。

## 项目概览

从甘特图查看项目进度和关键节点，也可通过飞书机器人查看项目。

## 快速开始

安装 Node.js 依赖，按 `.env.example` 配置飞书应用和事件回调，再启动服务。

```sh
npm install
# 启动前先配置 .env
npm start
```

## 文档与资源

- [.env.example](<.env.example>)
- [manifest.json](<manifest.json>)
- [frontend/](<frontend/>)

## 详细说明

# 飞书项目管理甘特图插件

一个功能完整的飞书项目管理甘特图插件，支持项目阶段管理、关键节点追踪和时间线可视化。

## 功能特性

- 📊 **甘特图可视化** - 直观展示项目时间线和阶段进度
- 🎯 **关键节点管理** - 追踪重要里程碑和关键时间点
- 📅 **时间线展示** - 清晰呈现项目整体时间规划
- 🤖 **机器人交互** - 通过飞书机器人命令快速操作
- 🎨 **飞书卡片** - 使用飞书原生卡片展示项目信息
- 📱 **多端适配** - 支持桌面端和移动端访问

## 项目结构

```
feishu-gantt-chart-plugin/
├── manifest.json              # 飞书插件配置文件
├── package.json               # Node.js项目配置
├── .env.example               # 环境变量示例
├── src/
│   ├── index.js              # 主入口文件
│   ├── routes/
│   │   ├── api.js            # REST API接口
│   │   ├── webhook.js        # 飞书事件回调处理
│   │   └── frontend.js       # 前端页面路由
│   ├── services/
│   │   └── project.js        # 项目管理服务
│   ├── models/
│   │   └── project.js        # 项目数据模型
│   ├── cards/
│   │   └── gantt-card.js     # 飞书卡片构建器
│   └── utils/
│       ├── crypto.js         # 加密工具
│       └── response.js       # 响应格式化
└── frontend/
    └── index.html            # 前端甘特图页面
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并填写配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
APP_ID=cli_xxxxxxxxxxxx
APP_SECRET=your_app_secret_here
APP_ENCRYPT_KEY=your_encrypt_key_here
APP_VERIFICATION_TOKEN=your_verification_token_here
PORT=3000
HOST=https://your-domain.com
```

### 3. 启动服务

开发模式：
```bash
npm run dev
```

生产模式：
```bash
npm start
```

## 飞书配置

### 1. 创建飞书应用

1. 访问 [飞书开放平台](https://open.feishu.cn/)
2. 创建企业自建应用
3. 配置应用基本信息

### 2. 配置权限

在飞书开放平台为应用添加以下权限：

- `im:message` - 获取与发送消息
- `im:message:send_as_bot` - 以应用身份发消息
- `im:chat` - 获取群组信息
- `im:chat:readonly` - 读取群组信息

### 3. 配置事件订阅

1. 在飞书开放平台配置事件订阅
2. 设置请求网址：`https://your-domain.com/webhook`
3. 订阅事件：`im.message.receive_v1`

### 4. 配置机器人

在飞书开放平台配置机器人：

- 机器人名称：甘特图助手
- 机器人描述：帮助您管理项目甘特图
- 机器人头像：上传合适的图标

### 5. 发布应用

1. 完成应用配置
2. 提交审核
3. 审核通过后发布应用

## 使用指南

### 机器人命令

在飞书群聊或私聊中使用以下命令：

#### 创建项目
```
/create_project 项目名称
```
示例：`/create_project 新产品开发项目`

#### 查看甘特图
```
/gantt [项目ID]
```
示例：`/gantt proj_123456`

#### 查看项目列表
```
/list
```

#### 添加阶段
```
/add_phase 项目ID 阶段名称 开始时间 结束时间
```
示例：`/add_phase proj_123456 需求分析 2024-01-01 2024-01-15`

#### 添加关键节点
```
/add_milestone 项目ID 节点名称 日期
```
示例：`/add_milestone proj_123456 需求评审 2024-01-15`

#### 查看帮助
```
/help
```

### API接口

#### 获取项目列表
```
GET /api/projects
```

#### 获取项目详情
```
GET /api/projects/:projectId
```

#### 创建项目
```
POST /api/projects
Body: {
  "name": "项目名称",
  "description": "项目描述",
  "startDate": "2024-01-01",
  "endDate": "2024-03-31"
}
```

#### 获取甘特图数据
```
GET /api/projects/:projectId/gantt
```

#### 获取飞书卡片
```
GET /api/projects/:projectId/card
```

#### 添加阶段
```
POST /api/projects/:projectId/phases
Body: {
  "name": "阶段名称",
  "startDate": "2024-01-01",
  "endDate": "2024-01-15",
  "progress": 0
}
```

#### 添加里程碑
```
POST /api/projects/:projectId/milestones
Body: {
  "name": "节点名称",
  "date": "2024-01-15",
  "type": "critical",
  "description": "节点描述"
}
```

## 部署说明

### 本地开发

1. 使用内网穿透工具（如 ngrok）暴露本地服务
2. 配置飞书事件订阅地址为内网穿透地址
3. 启动本地服务进行测试

### 生产部署

#### 方式一：云服务器部署

1. 购买云服务器并配置环境
2. 安装 Node.js (推荐 v18+)
3. 上传代码并安装依赖
4. 配置环境变量
5. 使用 PM2 管理进程：

```bash
npm install -g pm2
pm2 start src/index.js --name gantt-plugin
```

#### 方式二：容器化部署

创建 Dockerfile：

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

构建并运行：

```bash
docker build -t feishu-gantt-plugin .
docker run -p 3000:3000 feishu-gantt-plugin
```

### HTTPS配置

飞书要求使用 HTTPS 协议，推荐使用 Nginx 反向代理：

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 数据存储

当前版本使用内存存储，数据不会持久化。生产环境建议：

1. 使用数据库（MySQL、PostgreSQL、MongoDB等）
2. 实现 `ProjectService` 的数据持久化方法
3. 添加数据备份机制

## 安全建议

1. **密钥管理** - 妥善保管 APP_SECRET 和其他密钥
2. **签名验证** - 在 webhook 中验证请求签名
3. **权限控制** - 实现用户权限验证
4. **输入验证** - 对所有用户输入进行验证
5. **HTTPS** - 必须使用 HTTPS 协议

## 扩展功能

可以根据需求扩展以下功能：

- 项目成员管理
- 任务分配和追踪
- 进度提醒和通知
- 项目报表导出
- 多项目对比视图
- 数据导入导出
- 移动端优化

## 常见问题

### 1. 消息无法接收

- 检查事件订阅配置是否正确
- 确认 webhook 地址可访问
- 验证签名是否正确

### 2. 卡片不显示

- 检查卡片 JSON 格式是否正确
- 确认机器人有发送消息权限
- 查看飞书开放平台错误日志

### 3. Token 获取失败

- 检查 APP_ID 和 APP_SECRET 是否正确
- 确认应用已发布并启用
- 查看网络连接是否正常

## 技术栈

- **后端**: Node.js + Express
- **前端**: 原生 HTML/CSS/JavaScript
- **飞书集成**: 飞书开放平台 API
- **时间处理**: Moment.js

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交 Issue 或联系开发者。
