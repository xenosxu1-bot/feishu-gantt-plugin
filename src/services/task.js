const Task = require('../models/task');

/**
 * 任务服务
 */
class TaskService {
  constructor() {
    this.tasks = new Map();
    this.projectTasks = new Map(); // projectId -> Set(taskIds)
    this.memberTasks = new Map();  // memberId -> Set(taskIds)
    this.loadSampleData();
  }

  loadSampleData() {
    // 为示例项目创建任务
    const sampleTasks = [
      {
        projectId: 'project_sample',
        name: '需求文档编写',
        description: '编写详细的需求分析文档',
        type: 'task',
        status: 'completed',
        priority: 'high',
        progress: 100,
        startDate: '2024-01-01',
        endDate: '2024-01-10',
        assigneeId: 'member_1',
        estimatedHours: 40,
        actualHours: 38,
        tags: ['文档', '需求']
      },
      {
        projectId: 'project_sample',
        name: 'UI设计稿制作',
        description: '完成所有页面的UI设计',
        type: 'task',
        status: 'in_progress',
        priority: 'high',
        progress: 80,
        startDate: '2024-01-05',
        endDate: '2024-01-20',
        assigneeId: 'member_3',
        estimatedHours: 60,
        actualHours: 48,
        tags: ['设计', 'UI']
      },
      {
        projectId: 'project_sample',
        name: '前端页面开发',
        description: '实现前端页面功能',
        type: 'task',
        status: 'in_progress',
        priority: 'medium',
        progress: 45,
        startDate: '2024-01-15',
        endDate: '2024-02-15',
        assigneeId: 'member_2',
        participantIds: ['member_1'],
        estimatedHours: 120,
        actualHours: 54,
        tags: ['开发', '前端']
      },
      {
        projectId: 'project_sample',
        name: '后端API开发',
        description: '开发RESTful API接口',
        type: 'task',
        status: 'in_progress',
        priority: 'high',
        progress: 30,
        startDate: '2024-01-20',
        endDate: '2024-02-28',
        assigneeId: 'member_1',
        estimatedHours: 100,
        actualHours: 30,
        tags: ['开发', '后端']
      },
      {
        projectId: 'project_sample',
        name: '功能测试',
        description: '完成功能测试和Bug修复',
        type: 'task',
        status: 'pending',
        priority: 'medium',
        progress: 0,
        startDate: '2024-02-25',
        endDate: '2024-03-10',
        assigneeId: 'member_4',
        estimatedHours: 80,
        tags: ['测试', 'QA']
      }
    ];

    sampleTasks.forEach(data => {
      this.createTask(data);
    });
  }

  /**
   * 创建任务
   */
  createTask(data) {
    const task = new Task(data);
    this.tasks.set(task.id, task);
    
    // 添加到项目任务列表
    if (!this.projectTasks.has(task.projectId)) {
      this.projectTasks.set(task.projectId, new Set());
    }
    this.projectTasks.get(task.projectId).add(task.id);
    
    // 添加到负责人任务列表
    if (task.assigneeId) {
      if (!this.memberTasks.has(task.assigneeId)) {
        this.memberTasks.set(task.assigneeId, new Set());
      }
      this.memberTasks.get(task.assigneeId).add(task.id);
    }
    
    return task.toJSON();
  }

  /**
   * 获取任务详情
   */
  getTask(taskId) {
    const task = this.tasks.get(taskId);
    return task ? task.toJSON() : null;
  }

  /**
   * 更新任务
   */
  updateTask(taskId, data) {
    const task = this.tasks.get(taskId);
    if (!task) return null;
    
    // 如果负责人变更，更新成员任务映射
    if (data.assigneeId && data.assigneeId !== task.assigneeId) {
      // 从旧负责人移除
      if (task.assigneeId) {
        const oldMemberTasks = this.memberTasks.get(task.assigneeId);
        if (oldMemberTasks) {
          oldMemberTasks.delete(taskId);
        }
      }
      
      // 添加到新负责人
      if (!this.memberTasks.has(data.assigneeId)) {
        this.memberTasks.set(data.assigneeId, new Set());
      }
      this.memberTasks.get(data.assigneeId).add(taskId);
    }
    
    task.update(data);
    return task.toJSON();
  }

  /**
   * 删除任务
   */
  deleteTask(taskId) {
    const task = this.tasks.get(taskId);
    if (!task) return false;
    
    // 从项目任务列表移除
    const projectTasks = this.projectTasks.get(task.projectId);
    if (projectTasks) {
      projectTasks.delete(taskId);
    }
    
    // 从负责人任务列表移除
    if (task.assigneeId) {
      const memberTasks = this.memberTasks.get(task.assigneeId);
      if (memberTasks) {
        memberTasks.delete(taskId);
      }
    }
    
    return this.tasks.delete(taskId);
  }

  /**
   * 获取项目所有任务
   */
  getProjectTasks(projectId, filters = {}) {
    const taskIds = this.projectTasks.get(projectId);
    if (!taskIds) return [];
    
    let tasks = Array.from(taskIds).map(id => {
      const task = this.tasks.get(id);
      return task ? task.toJSON() : null;
    }).filter(Boolean);
    
    // 应用过滤器
    if (filters.status) {
      tasks = tasks.filter(t => t.status === filters.status);
    }
    if (filters.assigneeId) {
      tasks = tasks.filter(t => t.assigneeId === filters.assigneeId);
    }
    if (filters.priority) {
      tasks = tasks.filter(t => t.priority === filters.priority);
    }
    if (filters.type) {
      tasks = tasks.filter(t => t.type === filters.type);
    }
    
    return tasks;
  }

  /**
   * 获取成员的任务
   */
  getMemberTasks(memberId, filters = {}) {
    const taskIds = this.memberTasks.get(memberId);
    if (!taskIds) return [];
    
    let tasks = Array.from(taskIds).map(id => {
      const task = this.tasks.get(id);
      return task ? task.toJSON() : null;
    }).filter(Boolean);
    
    // 应用过滤器
    if (filters.status) {
      tasks = tasks.filter(t => t.status === filters.status);
    }
    if (filters.projectId) {
      tasks = tasks.filter(t => t.projectId === filters.projectId);
    }
    
    return tasks;
  }

  /**
   * 分配任务给成员
   */
  assignTask(taskId, memberId) {
    return this.updateTask(taskId, { assigneeId: memberId });
  }

  /**
   * 更新任务进度
   */
  updateTaskProgress(taskId, progress) {
    const task = this.tasks.get(taskId);
    if (!task) return null;
    
    task.updateProgress(progress);
    return task.toJSON();
  }

  /**
   * 添加任务评论
   */
  addTaskComment(taskId, comment) {
    const task = this.tasks.get(taskId);
    if (!task) return null;
    
    task.addComment(comment);
    return task.toJSON();
  }

  /**
   * 获取即将到期的任务
   */
  getUpcomingTasks(days = 7) {
    const upcomingDate = new Date();
    upcomingDate.setDate(upcomingDate.getDate() + days);
    
    const tasks = [];
    this.tasks.forEach(task => {
      if (task.dueDate || task.endDate) {
        const deadline = new Date(task.dueDate || task.endDate);
        if (deadline <= upcomingDate && task.status !== 'completed') {
          tasks.push(task.toJSON());
        }
      }
    });
    
    return tasks.sort((a, b) => {
      const dateA = new Date(a.dueDate || a.endDate);
      const dateB = new Date(b.dueDate || b.endDate);
      return dateA - dateB;
    });
  }

  /**
   * 获取任务统计
   */
  getTaskStats(projectId) {
    const tasks = this.getProjectTasks(projectId);
    
    const stats = {
      total: tasks.length,
      byStatus: {},
      byPriority: {},
      byAssignee: {},
      completionRate: 0,
      overdueTasks: 0
    };
    
    const today = new Date();
    
    tasks.forEach(task => {
      // 按状态统计
      stats.byStatus[task.status] = (stats.byStatus[task.status] || 0) + 1;
      
      // 按优先级统计
      stats.byPriority[task.priority] = (stats.byPriority[task.priority] || 0) + 1;
      
      // 按负责人统计
      if (task.assigneeId) {
        stats.byAssignee[task.assigneeId] = (stats.byAssignee[task.assigneeId] || 0) + 1;
      }
      
      // 逾期任务
      const deadline = new Date(task.dueDate || task.endDate);
      if (deadline < today && task.status !== 'completed') {
        stats.overdueTasks++;
      }
    });
    
    // 完成率
    stats.completionRate = tasks.length > 0 
      ? Math.round((stats.byStatus.completed || 0) / tasks.length * 100)
      : 0;
    
    return stats;
  }

  /**
   * 获取项目甘特图数据
   */
  getGanttData(projectId) {
    const tasks = this.getProjectTasks(projectId);
    
    return tasks.map(task => ({
      id: task.id,
      name: task.name,
      start: task.startDate,
      end: task.endDate,
      progress: task.progress,
      status: task.status,
      assignee: task.assigneeId,
      dependencies: task.dependsOn,
      type: task.type
    }));
  }
}

module.exports = new TaskService();
