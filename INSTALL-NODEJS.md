# Node.js 安装详细指南

## 🎯 快速安装（5分钟完成）

### 步骤 1：下载 Node.js（2分钟）

**方法 A：官网下载（推荐）**
1. 打开浏览器
2. 访问：https://nodejs.org/
3. 点击绿色按钮 "20.11.0 LTS"（或最新 LTS 版本）
4. 等待下载完成（约 30MB）

**方法 B：国内镜像下载（更快）**
1. 访问：https://npmmirror.com/mirrors/node/
2. 点击最新版本文件夹（如 v20.11.0）
3. 下载 `node-v20.11.0-x64.msi`

---

### 步骤 2：安装 Node.js（2分钟）

1. **双击下载的 `.msi` 文件**
2. 点击 "Next" → "Next" → "Next"
3. **重要：保持所有默认选项**（会自动配置环境变量）
4. 点击 "Install"
5. 等待安装完成（约1分钟）
6. 点击 "Finish"

---

### 步骤 3：验证安装（1分钟）

**重要：必须重新打开命令行窗口！**

1. 按 `Win + R`，输入 `cmd`，回车
2. 输入以下命令：
   ```
   node --version
   npm --version
   ```
3. 如果显示版本号，说明安装成功！

---

## 🚀 安装完成后

### 方法 1：使用检测脚本（推荐）

双击运行 `check-nodejs.bat`，它会自动：
- 检测 Node.js 是否安装
- 检测 npm 是否可用
- 自动安装项目依赖

### 方法 2：手动操作

打开命令行，依次运行：

```bash
# 1. 进入项目目录
cd d:\trae

# 2. 安装依赖
npm install

# 3. 启动服务
npm start
```

### 方法 3：使用启动脚本

双击运行 `start-server.bat`

---

## 📍 访问应用

服务启动后，打开浏览器访问：

- **前端页面**：http://localhost:3000/
- **API 接口**：http://localhost:3000/api/projects
- **健康检查**：http://localhost:3000/health

---

## ❓ 常见问题

### Q1: 安装后仍然提示"npm 无法识别"？

**解决方法：**
1. **关闭所有命令行窗口**
2. **重新打开命令行**（非常重要！）
3. 再次尝试运行 `npm --version`

如果还不行：
- 重启电脑
- 检查环境变量是否包含 Node.js 路径

### Q2: 如何检查环境变量？

1. 右键"此电脑" → "属性"
2. 点击"高级系统设置"
3. 点击"环境变量"
4. 在"系统变量"中找到"Path"
5. 点击"编辑"
6. 确保包含：`C:\Program Files\nodejs\`

### Q3: npm install 很慢？

使用国内镜像：
```bash
npm config set registry https://registry.npmmirror.com
npm install
```

### Q4: 端口被占用？

修改 `.env` 文件：
```
PORT=3001
```

---

## 📞 仍然无法解决？

如果按照以上步骤仍然无法安装，请提供以下信息：

1. 您的操作系统版本（Win10/Win11）
2. Node.js 安装路径
3. 运行 `where node` 的输出
4. 运行 `echo %PATH%` 的输出

我会为您提供进一步的帮助！

---

## 🎯 一键检测

双击运行项目根目录下的：
- `check-nodejs.bat` - 检测环境并安装依赖
- `start-server.bat` - 启动服务

这两个脚本会自动检测环境并给出提示。
