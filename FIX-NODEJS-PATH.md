# Node.js 环境变量配置指南

## 问题：Could not determine Node.js install directory

这个错误表示系统无法找到 Node.js 的安装路径，通常是因为环境变量没有正确配置。

---

## 🔧 解决方案

### 方案一：使用诊断脚本（推荐）

我已经为您创建了自动诊断和修复脚本：

1. **双击运行**
   ```
   d:\trae\diagnose-nodejs.bat
   ```

2. **脚本会自动：**
   - ✅ 查找 Node.js 安装路径
   - ✅ 测试 Node.js 是否正常
   - ✅ 测试 npm 是否正常
   - ✅ 安装项目依赖
   - ✅ 配置临时环境变量

3. **启动服务**
   ```
   双击运行: d:\trae\start-server-fixed.bat
   ```

---

### 方案二：手动配置环境变量

#### 步骤 1：找到 Node.js 安装路径

常见安装路径：
- `C:\Program Files\nodejs`
- `C:\Program Files (x86)\nodejs`
- `%LOCALAPPDATA%\Programs\nodejs`
- `D:\nodejs`

#### 步骤 2：添加到系统环境变量

1. **打开环境变量设置**
   - 右键"此电脑" → "属性"
   - 点击"高级系统设置"
   - 点击"环境变量"

2. **编辑 PATH 变量**
   - 在"系统变量"中找到"Path"
   - 点击"编辑"
   - 点击"新建"
   - 添加 Node.js 路径（如：`C:\Program Files\nodejs`）
   - 点击"确定"保存

3. **重启 PowerShell**
   - 关闭所有 PowerShell 窗口
   - 重新打开 PowerShell

4. **验证配置**
   ```powershell
   node --version
   npm --version
   ```

---

### 方案三：重新安装 Node.js

如果以上方法都不行，建议重新安装：

1. **卸载旧版本**
   - 控制面板 → 程序和功能
   - 找到 Node.js
   - 右键卸载

2. **下载最新版本**
   - 访问：https://nodejs.org/
   - 下载 LTS 版本

3. **安装**
   - 双击运行安装程序
   - **重要：保持默认选项**
   - 确保勾选 "Add to PATH"
   - 完成安装

4. **重启电脑**
   - 安装完成后重启电脑
   - 确保环境变量生效

---

## 🚀 快速启动流程

### 使用自动脚本（最简单）

1. **诊断环境**
   ```
   双击: d:\trae\diagnose-nodejs.bat
   ```

2. **启动服务**
   ```
   双击: d:\trae\start-server-fixed.bat
   ```

3. **访问应用**
   ```
   浏览器打开: http://localhost:3000/
   ```

---

## 📋 验证步骤

### 检查 Node.js 是否正确安装

打开 CMD 或 PowerShell，运行：

```powershell
# 检查 Node.js
node --version

# 检查 npm
npm --version

# 查看 Node.js 安装路径
where node

# 查看环境变量
echo %PATH%
```

### 预期输出

```
node --version
v20.11.0  (或类似版本号)

npm --version
10.2.4  (或类似版本号)

where node
C:\Program Files\nodejs\node.exe
```

---

## ⚠️ 常见问题

### Q1: 环境变量已添加但仍无法识别？

**解决方法：**
1. 关闭所有命令行窗口
2. 重启电脑
3. 重新打开命令行测试

### Q2: 安装在自定义路径？

**解决方法：**
1. 记住您的安装路径
2. 手动添加到环境变量
3. 或编辑 `diagnose-nodejs.bat` 添加您的路径

### Q3: 权限不足？

**解决方法：**
1. 以管理员身份运行脚本
2. 右键脚本 → "以管理员身份运行"

---

## 🎯 推荐操作

### 立即执行

1. **双击运行诊断脚本**
   ```
   d:\trae\diagnose-nodejs.bat
   ```

2. **等待完成**

3. **启动服务**
   ```
   d:\trae\start-server-fixed.bat
   ```

4. **访问应用**
   ```
   http://localhost:3000/
   ```

---

## 📞 仍然无法解决？

如果按照以上步骤仍然无法解决，请提供：

1. Node.js 安装路径（您选择的安装位置）
2. 运行 `where node` 的输出
3. 运行 `echo %PATH%` 的输出
4. 操作系统版本（Win10/Win11）

我会为您提供进一步的帮助！
