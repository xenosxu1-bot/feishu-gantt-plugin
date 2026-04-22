const express = require('express');
const router = express.Router();
const projectService = require('../services/project');
const memberService = require('../services/member');
const taskService = require('../services/task');
const notificationService = require('../services/notification');
const reportService = require('../services/report');
const importExportService = require('../services/importExport');
const comparisonService = require('../services/comparison');
const ResponseUtil = require('../utils/response');
const GanttCardBuilder = require('../cards/gantt-card');

// ==================== 项目路由 ====================

router.get('/projects', (req, res) => {
  try {
    const projects = projectService.getAllProjects();
    res.json(ResponseUtil.success(projects));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/projects/:projectId', (req, res) => {
  try {
    const project = projectService.getProject(req.params.projectId);
    if (project) {
      res.json(ResponseUtil.success(project));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/projects', (req, res) => {
  try {
    const project = projectService.createProject(req.body);
    res.json(ResponseUtil.success(project, '项目创建成功'));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.put('/projects/:projectId', (req, res) => {
  try {
    const project = projectService.updateProject(req.params.projectId, req.body);
    if (project) {
      res.json(ResponseUtil.success(project, '项目更新成功'));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.delete('/projects/:projectId', (req, res) => {
  try {
    const result = projectService.deleteProject(req.params.projectId);
    if (result) {
      res.json(ResponseUtil.success(null, '项目删除成功'));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// ==================== 甘特图和卡片路由 ====================

router.get('/projects/:projectId/gantt', (req, res) => {
  try {
    const ganttData = projectService.getGanttData(req.params.projectId);
    if (ganttData) {
      res.json(ResponseUtil.success(ganttData));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/projects/:projectId/card', (req, res) => {
  try {
    const project = projectService.getProject(req.params.projectId);
    if (project) {
      const card = GanttCardBuilder.buildGanttCard(project);
      res.json(ResponseUtil.success(card));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// ==================== 阶段路由 ====================

router.post('/projects/:projectId/phases', (req, res) => {
  try {
    const phase = projectService.addPhase(req.params.projectId, req.body);
    if (phase) {
      res.json(ResponseUtil.success(phase, '阶段添加成功'));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// ==================== 成员路由 ====================

router.get('/members', (req, res) => {
  try {
    const members = memberService.getAllMembers();
    res.json(ResponseUtil.success(members));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/members/:memberId', (req, res) => {
  try {
    const member = memberService.getMember(req.params.memberId);
    if (member) {
      res.json(ResponseUtil.success(member));
    } else {
      res.json(ResponseUtil.error('成员不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/members', (req, res) => {
  try {
    const member = memberService.createMember(req.body);
    res.json(ResponseUtil.success(member, '成员创建成功'));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.put('/members/:memberId', (req, res) => {
  try {
    const member = memberService.updateMember(req.params.memberId, req.body);
    if (member) {
      res.json(ResponseUtil.success(member, '成员更新成功'));
    } else {
      res.json(ResponseUtil.error('成员不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.delete('/members/:memberId', (req, res) => {
  try {
    const result = memberService.deleteMember(req.params.memberId);
    if (result) {
      res.json(ResponseUtil.success(null, '成员删除成功'));
    } else {
      res.json(ResponseUtil.error('成员不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// 项目成员管理
router.get('/projects/:projectId/members', (req, res) => {
  try {
    const members = memberService.getProjectMembers(req.params.projectId);
    res.json(ResponseUtil.success(members));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/projects/:projectId/members', (req, res) => {
  try {
    const { memberId, role } = req.body;
    const result = memberService.addMemberToProject(req.params.projectId, memberId, role);
    if (result) {
      res.json(ResponseUtil.success(null, '成员添加到项目成功'));
    } else {
      res.json(ResponseUtil.error('添加失败', 400));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.delete('/projects/:projectId/members/:memberId', (req, res) => {
  try {
    const result = memberService.removeMemberFromProject(req.params.projectId, req.params.memberId);
    if (result) {
      res.json(ResponseUtil.success(null, '成员从项目移除成功'));
    } else {
      res.json(ResponseUtil.error('移除失败', 400));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// ==================== 任务路由 ====================

router.get('/projects/:projectId/tasks', (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      assigneeId: req.query.assigneeId,
      priority: req.query.priority,
      type: req.query.type
    };
    const tasks = taskService.getProjectTasks(req.params.projectId, filters);
    res.json(ResponseUtil.success(tasks));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/tasks/:taskId', (req, res) => {
  try {
    const task = taskService.getTask(req.params.taskId);
    if (task) {
      res.json(ResponseUtil.success(task));
    } else {
      res.json(ResponseUtil.error('任务不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/projects/:projectId/tasks', (req, res) => {
  try {
    const taskData = { ...req.body, projectId: req.params.projectId };
    const task = taskService.createTask(taskData);
    
    // 发送任务分配通知
    if (task.assigneeId) {
      notificationService.notifyTaskAssigned(task, task.assigneeId, req.body.createdBy || '系统');
    }
    
    res.json(ResponseUtil.success(task, '任务创建成功'));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.put('/tasks/:taskId', (req, res) => {
  try {
    const task = taskService.updateTask(req.params.taskId, req.body);
    if (task) {
      res.json(ResponseUtil.success(task, '任务更新成功'));
    } else {
      res.json(ResponseUtil.error('任务不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.delete('/tasks/:taskId', (req, res) => {
  try {
    const result = taskService.deleteTask(req.params.taskId);
    if (result) {
      res.json(ResponseUtil.success(null, '任务删除成功'));
    } else {
      res.json(ResponseUtil.error('任务不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// 任务分配
router.post('/tasks/:taskId/assign', (req, res) => {
  try {
    const { assigneeId, assignerName } = req.body;
    const task = taskService.assignTask(req.params.taskId, assigneeId);
    if (task) {
      notificationService.notifyTaskAssigned(task, assigneeId, assignerName || '系统');
      res.json(ResponseUtil.success(task, '任务分配成功'));
    } else {
      res.json(ResponseUtil.error('任务不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// 更新任务进度
router.post('/tasks/:taskId/progress', (req, res) => {
  try {
    const { progress } = req.body;
    const task = taskService.updateTaskProgress(req.params.taskId, progress);
    if (task) {
      // 如果任务完成，发送通知
      if (progress === 100) {
        notificationService.notifyTaskCompleted(task, req.body.completedBy || '系统');
      }
      res.json(ResponseUtil.success(task, '进度更新成功'));
    } else {
      res.json(ResponseUtil.error('任务不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// 成员任务
router.get('/members/:memberId/tasks', (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      projectId: req.query.projectId
    };
    const tasks = taskService.getMemberTasks(req.params.memberId, filters);
    res.json(ResponseUtil.success(tasks));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// 任务统计
router.get('/projects/:projectId/task-stats', (req, res) => {
  try {
    const stats = taskService.getTaskStats(req.params.projectId);
    res.json(ResponseUtil.success(stats));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// ==================== 通知路由 ====================

router.get('/notifications', (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) {
      return res.json(ResponseUtil.error('需要提供用户ID', 400));
    }
    
    const options = {
      unreadOnly: req.query.unread === 'true',
      type: req.query.type,
      limit: parseInt(req.query.limit) || undefined,
      offset: parseInt(req.query.offset) || undefined
    };
    
    const notifications = notificationService.getUserNotifications(userId, options);
    res.json(ResponseUtil.success(notifications));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/notifications/unread-count', (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) {
      return res.json(ResponseUtil.error('需要提供用户ID', 400));
    }
    
    const count = notificationService.getUnreadCount(userId);
    res.json(ResponseUtil.success({ count }));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/notifications/:notificationId/read', (req, res) => {
  try {
    const notification = notificationService.markAsRead(req.params.notificationId);
    if (notification) {
      res.json(ResponseUtil.success(notification, '标记为已读成功'));
    } else {
      res.json(ResponseUtil.error('通知不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/notifications/read-all', (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.json(ResponseUtil.error('需要提供用户ID', 400));
    }
    
    const count = notificationService.markAllAsRead(userId);
    res.json(ResponseUtil.success({ count }, '全部标记为已读成功'));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// ==================== 报表路由 ====================

router.get('/projects/:projectId/reports/progress', (req, res) => {
  try {
    const report = reportService.generateProjectProgressReport(req.params.projectId);
    if (report) {
      res.json(ResponseUtil.success(report));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/projects/:projectId/reports/workload', (req, res) => {
  try {
    const report = reportService.generateMemberWorkloadReport(req.params.projectId);
    res.json(ResponseUtil.success(report));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/projects/:projectId/reports/tasks', (req, res) => {
  try {
    const dateRange = {
      start: req.query.startDate,
      end: req.query.endDate
    };
    const report = reportService.generateTaskCompletionReport(req.params.projectId, dateRange);
    res.json(ResponseUtil.success(report));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/report-templates', (req, res) => {
  try {
    const templates = reportService.getReportTemplates();
    res.json(ResponseUtil.success(templates));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// 导出报表
router.get('/projects/:projectId/reports/export', (req, res) => {
  try {
    const { type, format } = req.query;
    let report;
    
    switch (type) {
      case 'progress':
        report = reportService.generateProjectProgressReport(req.params.projectId);
        break;
      case 'workload':
        report = reportService.generateMemberWorkloadReport(req.params.projectId);
        break;
      case 'tasks':
        report = reportService.generateTaskCompletionReport(req.params.projectId);
        break;
      default:
        return res.json(ResponseUtil.error('未知的报表类型', 400));
    }
    
    if (!report) {
      return res.json(ResponseUtil.error('项目不存在', 404));
    }
    
    let exportData;
    switch (format) {
      case 'csv':
        exportData = reportService.exportToCSV(report);
        break;
      case 'json':
        exportData = reportService.exportToJSON(report);
        break;
      case 'markdown':
        exportData = reportService.exportToMarkdown(report);
        break;
      default:
        exportData = reportService.exportToJSON(report);
    }
    
    res.setHeader('Content-Type', exportData.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${exportData.filename}"`);
    res.send(exportData.data);
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// ==================== 导入导出路由 ====================

router.get('/projects/:projectId/export', (req, res) => {
  try {
    const format = req.query.format || 'json';
    const exportData = importExportService.exportProject(req.params.projectId, format);
    
    if (!exportData) {
      return res.json(ResponseUtil.error('项目不存在', 404));
    }
    
    res.setHeader('Content-Type', exportData.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${exportData.filename}"`);
    res.send(exportData.data);
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/projects/import', (req, res) => {
  try {
    const { data, format } = req.body;
    const result = importExportService.importProject(data, format);
    
    if (result.success) {
      res.json(ResponseUtil.success(result, '项目导入成功'));
    } else {
      res.json(ResponseUtil.error(result.error || '导入失败', 400));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/projects/:projectId/tasks/import', (req, res) => {
  try {
    const { tasks } = req.body;
    const result = importExportService.batchImportTasks(req.params.projectId, tasks);
    res.json(ResponseUtil.success(result, '任务批量导入完成'));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/projects/:projectId/members/import', (req, res) => {
  try {
    const { members } = req.body;
    const result = importExportService.batchImportMembers(req.params.projectId, members);
    res.json(ResponseUtil.success(result, '成员批量导入完成'));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.get('/import-templates/:type', (req, res) => {
  try {
    const template = importExportService.getImportTemplate(req.params.type);
    if (template) {
      res.setHeader('Content-Type', template.contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${template.filename}"`);
      res.send(template.data);
    } else {
      res.json(ResponseUtil.error('模板不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// ==================== 多项目对比路由 ====================

router.post('/comparison', (req, res) => {
  try {
    const { projectIds } = req.body;
    if (!projectIds || !Array.isArray(projectIds) || projectIds.length === 0) {
      return res.json(ResponseUtil.error('需要提供项目ID列表', 400));
    }
    
    const comparison = comparisonService.compareProjects(projectIds);
    if (comparison) {
      res.json(ResponseUtil.success(comparison));
    } else {
      res.json(ResponseUtil.error('项目不存在', 404));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

router.post('/comparison/export', (req, res) => {
  try {
    const { projectIds, format } = req.body;
    if (!projectIds || !Array.isArray(projectIds)) {
      return res.json(ResponseUtil.error('需要提供项目ID列表', 400));
    }
    
    const exportData = comparisonService.exportComparisonReport(projectIds, format || 'json');
    if (exportData) {
      res.setHeader('Content-Type', exportData.contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${exportData.filename}"`);
      res.send(exportData.data);
    } else {
      res.json(ResponseUtil.error('导出失败', 500));
    }
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

// ==================== 仪表盘路由 ====================

router.get('/dashboard', (req, res) => {
  try {
    const projects = projectService.getAllProjects();
    const members = memberService.getAllMembers();
    
    // 统计信息
    const stats = {
      totalProjects: projects.length,
      activeProjects: projects.filter(p => p.status === 'in_progress').length,
      completedProjects: projects.filter(p => p.status === 'completed').length,
      totalMembers: members.length,
      avgProgress: projects.length > 0 
        ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
        : 0
    };
    
    // 即将到期的任务
    const upcomingTasks = taskService.getUpcomingTasks(7);
    
    // 最近活动
    const recentProjects = projects
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 5);
    
    res.json(ResponseUtil.success({
      stats,
      upcomingTasks,
      recentProjects
    }));
  } catch (error) {
    res.json(ResponseUtil.error(error.message));
  }
});

module.exports = router;
