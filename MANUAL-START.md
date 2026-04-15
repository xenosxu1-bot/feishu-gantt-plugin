# 🚀 手动启动指南（最简单的方法）

如果自动脚本无响应，请按照以下步骤手动操作。

---

## 📋 方法一：使用 CMD（推荐，最简单）

### 步骤 1：打开 CMD

1. 按键盘 `Win + R`
2. 输入 `cmd`
3. 按回车

### 步骤 2：找到 Node.js 路径

在 CMD 中运行以下命令：

```cmd
where node
```

**可能的结果：**

**情况 A：显示路径**
```
C:\Program Files\nodejs\node.exe
```
说明 Node.js 已正确安装，记下这个路径（去掉 `\node.exe` 部分）

**情况 B：显示"找不到"**
```
信息: 用给定模式无法找到文件。
```
说明环境变量未配置，继续下一步手动查找

### 步骤 3：手动查找 Node.js

打开文件资源管理器，检查以下路径：

1. `C:\Program Files\nodejs`
2. `C:\Program Files (x86)\nodejs`
3. `C:\Users\你的用户名\AppData\Local\Programs\nodejs`
4. `D:\nodejs`
5. 你安装时选择的自定义路径

**找到包含以下文件的文件夹：**
- `node.exe`
- `npm.cmd`

**记下这个完整路径**，例如：
```
C:\Program Files\nodejs
```

### 步骤 4：使用完整路径安装依赖

在 CMD 中运行（替换路径为你的实际路径）：

```cmd
cd d:\trae
"C:\Program Files\nodejs\npm.cmd" install
```

**注意：** 如果路径包含空格，必须用引号括起来

### 步骤 5：启动服务

```cmd
"C:\Program Files\nodejs\node.exe" src\index.js
```

### 步骤 6：访问应用

打开浏览器，访问：
```
http://localhost:3000/
```

---

## 📋 方法二：使用交互式脚本

### 步骤 1：双击运行

```
d:\trae\simple-start.bat
```

### 步骤 2：按提示操作

1. 选择 Node.js 安装路径（输入数字 1-5）
2. 如果是自定义路径，输入完整路径
3. 选择是否安装依赖（输入 Y）
4. 选择是否启动服务（输入 Y）

---

## 📋 方法三：配置环境变量（一劳永逸）

### 步骤 1：打开环境变量设置

1. 右键"此电脑" → "属性"
2. 点击"高级系统设置"
3. 点击"环境变量"按钮

### 步骤 2：编辑 PATH

1. 在"系统变量"区域找到 `Path`
2. 点击"编辑"
3. 点击"新建"
4. 输入 Node.js 路径，例如：
   ```
   C:\Program Files\nodejs
   ```
5. 点击"确定"保存所有窗口

### 步骤 3：重启 CMD

1. 关闭所有 CMD 窗口
2. 重新打开 CMD
3. 测试：
   ```cmd
   node --version
   npm --version
   ```

### 步骤 4：启动项目

```cmd
cd d:\trae
npm install
npm start
```

---

## 🎯 快速测试 Node.js 是否安装

### 方法 1：文件资源管理器

1. 打开文件资源管理器
2. 导航到 `C:\Program Files\`
3. 查看是否有 `nodejs` 文件夹
4. 打开该文件夹，查看是否有 `node.exe`

### 方法 2：搜索

1. 按 `Win` 键
2. 搜索 `node.exe`
3. 右键搜索结果 → "打开文件位置"

---

## ⚡ 最快的方法（复制粘贴）

### 如果 Node.js 在默认路径：

打开 CMD，复制粘贴以下命令：

```cmd
cd d:\trae && "C:\Program Files\nodejs\npm.cmd" install && "C:\Program Files\nodejs\node.exe" src\index.js
```

### 如果在 AppData 路径：

```cmd
cd d:\trae && "%LOCALAPPDATA%\Programs\nodejs\npm.cmd" install && "%LOCALAPPDATA%\Programs\nodejs\node.exe" src\index.js
```

---

## 🔍 故障排查

### 问题 1：找不到 Node.js

**解决：**
1. 确认是否真的安装了 Node.js
2. 记住安装时选择的路径
3. 使用文件搜索找到 `node.exe`

### 问题 2：npm install 很慢

**解决：** 使用国内镜像
```cmd
"C:\Program Files\nodejs\npm.cmd" config set registry https://registry.npmmirror.com
"C:\Program Files\nodejs\npm.cmd" install
```

### 问题 3：端口被占用

**解决：** 修改 `.env` 文件
```
PORT=3001
```

### 问题 4：权限不足

**解决：** 以管理员身份运行 CMD
1. 搜索 "cmd"
2. 右键 → "以管理员身份运行"

---

## ✅ 成功标志

当你看到以下输出时，说明成功了：

```
🚀 飞书甘特图插件服务已启动
📍 服务地址: http://localhost:3000
🔗 Webhook地址: http://localhost:3000/webhook
📊 API地址: http://localhost:3000/api
```

---

## 📞 需要帮助？

如果按照以上步骤仍然无法启动，请告诉我：

1. **Node.js 是否已安装？**
   - 在文件资源管理器中能否找到 `node.exe`？
   - 在哪个路径下？

2. **运行 `where node` 的输出是什么？**

3. **运行 `dir "C:\Program Files\nodejs"` 的输出是什么？**

4. **您的操作系统版本？** (Win10/Win11)

我会根据您的具体情况提供针对性的解决方案！

---

## 🎯 现在请尝试

### 最简单的方法：

1. 按 `Win + R`
2. 输入 `cmd`，回车
3. 复制粘贴：
   ```cmd
   cd d:\trae
   "C:\Program Files\nodejs\npm.cmd" install
   "C:\Program Files\nodejs\node.exe" src\index.js
   ```

如果提示找不到文件，告诉我错误信息！
