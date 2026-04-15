# API 接口文档

## 基础信息

- **Base URL**: `http://localhost:3000/api`
- **Content-Type**: `application/json`
- **响应格式**: JSON

## 通用响应格式

### 成功响应

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {},
  "timestamp": 1234567890
}
```

### 错误响应

```json
{
  "code": -1,
  "message": "错误信息",
  "data": null,
  "timestamp": 1234567890
}
```

## 项目管理接口

### 1. 获取项目列表

获取所有项目列表。

**请求**
```
GET /api/projects
```

**响应示例**
```json
{
  "code": 0,
  "message": "操作成功",
  "data": [
    {
      "id": "proj_123456",
      "name": "新产品开发项目",
      "description": "开发一款新的移动应用产品",
      "startDate": "2024-01-01",
      "endDate": "2024-03-31",
      "status": "in_progress",
      "progress": 45,
      "phases": [...],
      "milestones": [...],
      "createdAt": "2024-01-01 10:00:00",
      "updatedAt": "2024-01-15 15:30:00"
    }
  ]
}
```

### 2. 获取项目详情

根据项目ID获取项目详细信息。

**请求**
```
GET /api/projects/:projectId
```

**路径参数**
- `projectId`: 项目ID

**响应示例**
```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "id": "proj_123456",
    "name": "新产品开发项目",
    "description": "开发一款新的移动应用产品",
    "startDate": "2024-01-01",
    "endDate": "2024-03-31",
    "status": "in_progress",
    "progress": 45,
    "phases": [
      {
        "id": "phase_001",
        "name": "需求分析",
        "startDate": "2024-01-01",
        "endDate": "2024-01-15",
        "progress": 100,
        "status": "completed",
        "color": "#4A90E2"
      }
    ],
    "milestones": [
      {
        "id": "ms_001",
        "name": "需求评审完成",
        "date": "2024-01-15",
        "type": "critical",
        "description": "需求文档评审通过",
        "status": "completed"
      }
    ]
  }
}
```

### 3. 创建项目

创建一个新项目。

**请求**
```
POST /api/projects
```

**请求体**
```json
{
  "name": "项目名称",
  "description": "项目描述",
  "startDate": "2024-01-01",
  "endDate": "2024-03-31",
  "ownerId": "user_001"
}
```

**字段说明**
- `name` (必填): 项目名称
- `description` (可选): 项目描述
- `startDate` (可选): 开始时间，默认为当天
- `endDate` (可选): 结束时间，默认为开始时间后30天
- `ownerId` (可选): 项目负责人ID

**响应示例**
```json
{
  "code": 0,
  "message": "项目创建成功",
  "data": {
    "id": "proj_123456",
    "name": "项目名称",
    "description": "项目描述",
    "startDate": "2024-01-01",
    "endDate": "2024-03-31",
    "status": "planning",
    "progress": 0,
    "phases": [],
    "milestones": []
  }
}
```

### 4. 更新项目

更新项目信息。

**请求**
```
PUT /api/projects/:projectId
```

**路径参数**
- `projectId`: 项目ID

**请求体**
```json
{
  "name": "新项目名称",
  "description": "新项目描述",
  "status": "in_progress"
}
```

**响应示例**
```json
{
  "code": 0,
  "message": "项目更新成功",
  "data": {
    "id": "proj_123456",
    "name": "新项目名称",
    ...
  }
}
```

### 5. 删除项目

删除指定项目。

**请求**
```
DELETE /api/projects/:projectId
```

**路径参数**
- `projectId`: 项目ID

**响应示例**
```json
{
  "code": 0,
  "message": "项目删除成功",
  "data": null
}
```

## 甘特图接口

### 6. 获取甘特图数据

获取项目的甘特图可视化数据。

**请求**
```
GET /api/projects/:projectId/gantt
```

**路径参数**
- `projectId`: 项目ID

**响应示例**
```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "projectId": "proj_123456",
    "projectName": "新产品开发项目",
    "totalDays": 90,
    "startDate": "2024-01-01",
    "endDate": "2024-03-31",
    "phases": [
      {
        "id": "phase_001",
        "name": "需求分析",
        "startDate": "2024-01-01",
        "endDate": "2024-01-15",
        "progress": 100,
        "status": "completed",
        "startOffset": 0,
        "duration": 14
      }
    ],
    "milestones": [
      {
        "id": "ms_001",
        "name": "需求评审完成",
        "date": "2024-01-15",
        "type": "critical",
        "offset": 14
      }
    ]
  }
}
```

### 7. 获取飞书卡片

获取项目的飞书卡片JSON。

**请求**
```
GET /api/projects/:projectId/card
```

**路径参数**
- `projectId`: 项目ID

**响应示例**
```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "config": {
      "wide_screen_mode": true
    },
    "elements": [
      {
        "tag": "div",
        "text": {
          "content": "📊 **新产品开发项目**",
          "tag": "lark_md"
        }
      }
    ]
  }
}
```

## 阶段管理接口

### 8. 添加阶段

为项目添加新阶段。

**请求**
```
POST /api/projects/:projectId/phases
```

**路径参数**
- `projectId`: 项目ID

**请求体**
```json
{
  "name": "阶段名称",
  "startDate": "2024-01-01",
  "endDate": "2024-01-15",
  "progress": 0,
  "status": "pending"
}
```

**字段说明**
- `name` (必填): 阶段名称
- `startDate` (必填): 开始时间
- `endDate` (必填): 结束时间
- `progress` (可选): 进度百分比，默认0
- `status` (可选): 状态，默认pending

**响应示例**
```json
{
  "code": 0,
  "message": "阶段添加成功",
  "data": {
    "id": "phase_002",
    "name": "阶段名称",
    "startDate": "2024-01-01",
    "endDate": "2024-01-15",
    "progress": 0,
    "status": "pending",
    "color": "#7B68EE"
  }
}
```

### 9. 更新阶段

更新项目阶段信息。

**请求**
```
PUT /api/projects/:projectId/phases/:phaseId
```

**路径参数**
- `projectId`: 项目ID
- `phaseId`: 阶段ID

**请求体**
```json
{
  "progress": 50,
  "status": "in_progress"
}
```

**响应示例**
```json
{
  "code": 0,
  "message": "阶段更新成功",
  "data": {
    "id": "phase_001",
    "progress": 50,
    "status": "in_progress"
  }
}
```

### 10. 删除阶段

删除项目阶段。

**请求**
```
DELETE /api/projects/:projectId/phases/:phaseId
```

**路径参数**
- `projectId`: 项目ID
- `phaseId`: 阶段ID

**响应示例**
```json
{
  "code": 0,
  "message": "阶段删除成功",
  "data": null
}
```

## 里程碑管理接口

### 11. 添加里程碑

为项目添加关键节点。

**请求**
```
POST /api/projects/:projectId/milestones
```

**路径参数**
- `projectId`: 项目ID

**请求体**
```json
{
  "name": "节点名称",
  "date": "2024-01-15",
  "type": "critical",
  "description": "节点描述"
}
```

**字段说明**
- `name` (必填): 节点名称
- `date` (必填): 节点日期
- `type` (可选): 节点类型 (critical/important/normal)，默认normal
- `description` (可选): 节点描述

**响应示例**
```json
{
  "code": 0,
  "message": "里程碑添加成功",
  "data": {
    "id": "ms_002",
    "name": "节点名称",
    "date": "2024-01-15",
    "type": "critical",
    "description": "节点描述",
    "status": "pending"
  }
}
```

### 12. 更新里程碑

更新里程碑信息。

**请求**
```
PUT /api/projects/:projectId/milestones/:milestoneId
```

**路径参数**
- `projectId`: 项目ID
- `milestoneId`: 里程碑ID

**请求体**
```json
{
  "status": "completed",
  "description": "更新后的描述"
}
```

**响应示例**
```json
{
  "code": 0,
  "message": "里程碑更新成功",
  "data": {
    "id": "ms_001",
    "status": "completed"
  }
}
```

### 13. 删除里程碑

删除项目里程碑。

**请求**
```
DELETE /api/projects/:projectId/milestones/:milestoneId
```

**路径参数**
- `projectId`: 项目ID
- `milestoneId`: 里程碑ID

**响应示例**
```json
{
  "code": 0,
  "message": "里程碑删除成功",
  "data": null
}
```

## 状态枚举

### 项目状态
- `planning`: 规划中
- `pending`: 待开始
- `in_progress`: 进行中
- `completed`: 已完成
- `delayed`: 已延期
- `cancelled`: 已取消

### 阶段状态
- `pending`: 待开始
- `in_progress`: 进行中
- `completed`: 已完成
- `delayed`: 已延期

### 里程碑类型
- `critical`: 关键节点 (红色)
- `important`: 重要节点 (黄色)
- `normal`: 普通节点 (绿色)

## 错误码说明

- `0`: 成功
- `-1`: 通用错误
- `400`: 请求参数错误
- `404`: 资源不存在
- `500`: 服务器内部错误

## 使用示例

### cURL 示例

```bash
# 获取项目列表
curl http://localhost:3000/api/projects

# 创建项目
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"测试项目","description":"这是一个测试项目"}'

# 添加阶段
curl -X POST http://localhost:3000/api/projects/proj_123456/phases \
  -H "Content-Type: application/json" \
  -d '{"name":"需求分析","startDate":"2024-01-01","endDate":"2024-01-15"}'

# 更新进度
curl -X PUT http://localhost:3000/api/projects/proj_123456/phases/phase_001 \
  -H "Content-Type: application/json" \
  -d '{"progress":50,"status":"in_progress"}'
```

### JavaScript 示例

```javascript
// 获取项目列表
const response = await fetch('http://localhost:3000/api/projects');
const result = await response.json();
console.log(result.data);

// 创建项目
const createResponse = await fetch('http://localhost:3000/api/projects', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: '新项目',
    description: '项目描述'
  })
});
const newProject = await createResponse.json();

// 添加阶段
const phaseResponse = await fetch('http://localhost:3000/api/projects/proj_123456/phases', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: '需求分析',
    startDate: '2024-01-01',
    endDate: '2024-01-15'
  })
});
```
