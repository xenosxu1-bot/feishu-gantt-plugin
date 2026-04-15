const express = require('express');
const router = express.Router();
const CryptoUtil = require('../utils/crypto');
const ResponseUtil = require('../utils/response');
const projectService = require('../services/project');
const GanttCardBuilder = require('../cards/gantt-card');
const axios = require('axios');

const APP_ID = process.env.APP_ID;
const APP_SECRET = process.env.APP_SECRET;

let tenantAccessToken = null;
let tokenExpireTime = 0;

async function getTenantAccessToken() {
  if (tenantAccessToken && Date.now() < tokenExpireTime) {
    return tenantAccessToken;
  }

  try {
    const response = await axios.post(
      'https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal',
      {
        app_id: APP_ID,
        app_secret: APP_SECRET
      }
    );

    if (response.data.code === 0) {
      tenantAccessToken = response.data.tenant_access_token;
      tokenExpireTime = Date.now() + (response.data.expire - 300) * 1000;
      return tenantAccessToken;
    }
    throw new Error('获取access_token失败');
  } catch (error) {
    console.error('获取tenant_access_token失败:', error.message);
    throw error;
  }
}

async function sendMessage(receiveId, receiveIdType, content, msgType = 'interactive') {
  try {
    const token = await getTenantAccessToken();
    await axios.post(
      'https://open.feishu.cn/open-apis/im/v1/messages',
      {
        receive_id_type: receiveIdType,
        content: JSON.stringify(content),
        msg_type: msgType
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        params: {
          receive_id: receiveId
        }
      }
    );
  } catch (error) {
    console.error('发送消息失败:', error.message);
  }
}

router.post('/', async (req, res) => {
  try {
    const body = req.body;
    
    if (body.type === 'url_verification') {
      return res.json(ResponseUtil.challenge(body.challenge));
    }

    const event = body.event;
    if (!event || !event.message) {
      return res.json(ResponseUtil.success());
    }

    const message = event.message;
    const messageType = message.message_type;
    const content = JSON.parse(message.content);
    const senderId = message.sender.sender_id.user_id;
    const chatId = message.chat_id;

    if (messageType === 'text') {
      const text = content.text.trim();
      await handleTextCommand(text, senderId, chatId);
    }

    res.json(ResponseUtil.success());
  } catch (error) {
    console.error('处理webhook错误:', error);
    res.json(ResponseUtil.success());
  }
});

async function handleTextCommand(text, senderId, chatId) {
  const commands = text.split(/\s+/);
  const command = commands[0].toLowerCase();

  switch (command) {
    case '/create_project':
    case '创建项目':
      await handleCreateProject(commands, chatId);
      break;
    
    case '/gantt':
    case '查看甘特图':
      await handleViewGantt(commands, chatId);
      break;
    
    case '/list':
    case '项目列表':
      await handleProjectList(chatId);
      break;
    
    case '/add_phase':
    case '添加阶段':
      await handleAddPhase(commands, chatId);
      break;
    
    case '/add_milestone':
    case '添加节点':
      await handleAddMilestone(commands, chatId);
      break;
    
    case '/help':
    case '帮助':
      await handleHelp(chatId);
      break;
    
    default:
      await handleHelp(chatId);
  }
}

async function handleCreateProject(commands, chatId) {
  if (commands.length < 2) {
    await sendMessage(chatId, 'chat_id', {
      "msg_type": "text",
      "content": "请提供项目名称，例如：/create_project 新项目名称"
    }, 'text');
    return;
  }

  const projectName = commands.slice(1).join(' ');
  const project = projectService.createProject({
    name: projectName,
    description: `项目: ${projectName}`
  });

  const card = GanttCardBuilder.buildGanttCard(project);
  await sendMessage(chatId, 'chat_id', card);
}

async function handleViewGantt(commands, chatId) {
  if (commands.length < 2) {
    const projects = projectService.getAllProjects();
    if (projects.length > 0) {
      const card = GanttCardBuilder.buildGanttCard(projects[0]);
      await sendMessage(chatId, 'chat_id', card);
    } else {
      await sendMessage(chatId, 'chat_id', {
        "msg_type": "text",
        "content": "暂无项目，请先创建项目"
      }, 'text');
    }
    return;
  }

  const projectId = commands[1];
  const project = projectService.getProject(projectId);
  
  if (project) {
    const card = GanttCardBuilder.buildGanttCard(project);
    await sendMessage(chatId, 'chat_id', card);
  } else {
    await sendMessage(chatId, 'chat_id', {
      "msg_type": "text",
      "content": "项目不存在"
    }, 'text');
  }
}

async function handleProjectList(chatId) {
  const projects = projectService.getAllProjects();
  const card = GanttCardBuilder.buildProjectListCard(projects);
  await sendMessage(chatId, 'chat_id', card);
}

async function handleAddPhase(commands, chatId) {
  if (commands.length < 5) {
    await sendMessage(chatId, 'chat_id', {
      "msg_type": "text",
      "content": "参数错误，格式：/add_phase 项目ID 阶段名称 开始时间 结束时间"
    }, 'text');
    return;
  }

  const projectId = commands[1];
  const phaseName = commands[2];
  const startDate = commands[3];
  const endDate = commands[4];

  const phase = projectService.addPhase(projectId, {
    name: phaseName,
    startDate: startDate,
    endDate: endDate,
    progress: 0
  });

  if (phase) {
    const project = projectService.getProject(projectId);
    const card = GanttCardBuilder.buildGanttCard(project);
    await sendMessage(chatId, 'chat_id', card);
  } else {
    await sendMessage(chatId, 'chat_id', {
      "msg_type": "text",
      "content": "项目不存在"
    }, 'text');
  }
}

async function handleAddMilestone(commands, chatId) {
  if (commands.length < 4) {
    await sendMessage(chatId, 'chat_id', {
      "msg_type": "text",
      "content": "参数错误，格式：/add_milestone 项目ID 节点名称 日期"
    }, 'text');
    return;
  }

  const projectId = commands[1];
  const milestoneName = commands[2];
  const date = commands[3];

  const milestone = projectService.addMilestone(projectId, {
    name: milestoneName,
    date: date,
    type: 'normal'
  });

  if (milestone) {
    const project = projectService.getProject(projectId);
    const card = GanttCardBuilder.buildGanttCard(project);
    await sendMessage(chatId, 'chat_id', card);
  } else {
    await sendMessage(chatId, 'chat_id', {
      "msg_type": "text",
      "content": "项目不存在"
    }, 'text');
  }
}

async function handleHelp(chatId) {
  const helpText = `📊 **甘特图助手使用指南**

**可用命令：**

1. 创建项目
   /create_project 项目名称
   
2. 查看甘特图
   /gantt [项目ID]
   
3. 项目列表
   /list
   
4. 添加阶段
   /add_phase 项目ID 阶段名称 开始时间 结束时间
   
5. 添加节点
   /add_milestone 项目ID 节点名称 日期
   
6. 帮助
   /help

**示例：**
/create_project 新产品开发
/add_phase proj_xxx 需求分析 2024-01-01 2024-01-15
/add_milestone proj_xxx 需求评审 2024-01-15`;

  await sendMessage(chatId, 'chat_id', {
    "msg_type": "text",
    "content": helpText
  }, 'text');
}

module.exports = router;
