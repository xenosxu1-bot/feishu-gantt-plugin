/**
 * 报表导出服务
 */
class ReportService {
  constructor() {
    this.reportTemplates = new Map();
    this.initTemplates();
  }

  initTemplates() {
    // 项目进度报表模板
    this.reportTemplates.set('project_progress', {
      name: '项目进度报表',
      description: '展示项目整体进度、阶段完成情况和关键指标',
      fields: ['projectName', 'progress', 'status', 'phases', 'milestones', 'tasks']
    });

    // 成员工作负载报表
    this.reportTemplates.set('member_workload', {
      name: '成员工作负载报表',
      description: '展示团队成员的任务分配和工作量分布',
      fields: ['memberName', 'assignedTasks', 'completedTasks', 'workload', 'efficiency']
    });

    // 任务完成报表
    this.reportTemplates.set('task_completion', {
      name: '任务完成报表',
      description: '展示任务完成情况、逾期任务和完成率统计',
      fields: ['taskName', 'assignee', 'status', 'progress', 'dueDate', 'actualCompletion']
    });

    // 时间追踪报表
    this.reportTemplates.set('time_tracking', {
      name: '时间追踪报表',
      description: '展示预估工时与实际工时对比',
      fields: ['taskName', 'estimatedHours', 'actualHours', 'variance', 'efficiency']
    });
  }

  /**
   * 生成项目进度报表
   */
  generateProjectProgressReport(projectId) {
    const projectService = require('./project');
    const taskService = require('./task');
    const memberService = require('./member');

    const project = projectService.getProject(projectId);
    if (!project) return null;

    const tasks = taskService.getProjectTasks(projectId);
    const members = memberService.getProjectMembers(projectId);
    const taskStats = taskService.getTaskStats(projectId);

    // 计算各阶段进度
    const phaseProgress = project.phases.map(phase => {
      const phaseTasks = tasks.filter(t => 
        new Date(t.startDate) >= new Date(phase.startDate) &&
        new Date(t.endDate) <= new Date(phase.endDate)
      );
      
      const completedTasks = phaseTasks.filter(t => t.status === 'completed').length;
      const progress = phaseTasks.length > 0 
        ? Math.round((completedTasks / phaseTasks.length) * 100)
        : phase.progress;

      return {
        name: phase.name,
        progress,
        status: phase.status,
        taskCount: phaseTasks.length,
        completedTasks
      };
    });

    // 计算成员贡献
    const memberContributions = members.map(member => {
      const memberTasks = tasks.filter(t => t.assigneeId === member.id);
      const completed = memberTasks.filter(t => t.status === 'completed').length;
      
      return {
        name: member.name,
        role: member.projectRole,
        totalTasks: memberTasks.length,
        completedTasks: completed,
        completionRate: memberTasks.length > 0 
          ? Math.round((completed / memberTasks.length) * 100)
          : 0
      };
    });

    return {
      reportType: 'project_progress',
      generatedAt: new Date().toISOString(),
      project: {
        id: project.id,
        name: project.name,
        description: project.description,
        startDate: project.startDate,
        endDate: project.endDate,
        progress: project.progress,
        status: project.status
      },
      summary: {
        totalTasks: tasks.length,
        completedTasks: taskStats.byStatus.completed || 0,
        inProgressTasks: taskStats.byStatus.in_progress || 0,
        pendingTasks: taskStats.byStatus.pending || 0,
        overdueTasks: taskStats.overdueTasks,
        completionRate: taskStats.completionRate
      },
      phaseProgress,
      memberContributions,
      milestones: project.milestones,
      risks: this.analyzeRisks(project, tasks)
    };
  }

  /**
   * 生成成员工作负载报表
   */
  generateMemberWorkloadReport(projectId) {
    const memberService = require('./member');
    const taskService = require('./task');

    const members = memberService.getProjectMembers(projectId);
    const allTasks = taskService.getProjectTasks(projectId);

    const workloadData = members.map(member => {
      const memberTasks = allTasks.filter(t => t.assigneeId === member.id);
      const activeTasks = memberTasks.filter(t => t.status === 'in_progress');
      const completedTasks = memberTasks.filter(t => t.status === 'completed');
      
      // 计算工时
      const totalEstimated = memberTasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
      const totalActual = memberTasks.reduce((sum, t) => sum + (t.actualHours || 0), 0);

      // 计算效率
      const efficiency = totalEstimated > 0 && totalActual > 0
        ? Math.round((totalEstimated / totalActual) * 100)
        : 100;

      return {
        memberId: member.id,
        name: member.name,
        department: member.department,
        role: member.projectRole,
        skills: member.skills,
        workload: {
          total: memberTasks.length,
          active: activeTasks.length,
          completed: completedTasks.length,
          overdue: memberTasks.filter(t => {
            const deadline = new Date(t.dueDate || t.endDate);
            return deadline < new Date() && t.status !== 'completed';
          }).length
        },
        timeTracking: {
          estimatedHours: totalEstimated,
          actualHours: totalActual,
          efficiency
        },
        tasks: memberTasks.map(t => ({
          id: t.id,
          name: t.name,
          status: t.status,
          progress: t.progress,
          priority: t.priority,
          dueDate: t.dueDate || t.endDate
        }))
      };
    });

    return {
      reportType: 'member_workload',
      generatedAt: new Date().toISOString(),
      projectId,
      summary: {
        totalMembers: members.length,
        averageWorkload: Math.round(workloadData.reduce((sum, m) => sum + m.workload.total, 0) / members.length),
        overloadedMembers: workloadData.filter(m => m.workload.active > 5).length
      },
      members: workloadData
    };
  }

  /**
   * 生成任务完成报表
   */
  generateTaskCompletionReport(projectId, dateRange = {}) {
    const taskService = require('./task');
    const memberService = require('./member');

    let tasks = taskService.getProjectTasks(projectId);

    // 按日期范围过滤
    if (dateRange.start || dateRange.end) {
      tasks = tasks.filter(t => {
        const taskDate = new Date(t.createdAt);
        if (dateRange.start && taskDate < new Date(dateRange.start)) return false;
        if (dateRange.end && taskDate > new Date(dateRange.end)) return false;
        return true;
      });
    }

    const taskDetails = tasks.map(task => {
      const assignee = memberService.getMember(task.assigneeId);
      
      return {
        id: task.id,
        name: task.name,
        type: task.type,
        status: task.status,
        priority: task.priority,
        progress: task.progress,
        assignee: assignee ? assignee.name : '未分配',
        startDate: task.startDate,
        dueDate: task.dueDate || task.endDate,
        actualStartDate: task.actualStartDate,
        actualEndDate: task.actualEndDate,
        estimatedHours: task.estimatedHours,
        actualHours: task.actualHours,
        isOverdue: this.isTaskOverdue(task)
      };
    });

    // 按状态分组统计
    const byStatus = tasks.reduce((acc, t) => {
      acc[t.status] = (acc[t.status] || 0) + 1;
      return acc;
    }, {});

    // 按优先级分组统计
    const byPriority = tasks.reduce((acc, t) => {
      acc[t.priority] = (acc[t.priority] || 0) + 1;
      return acc;
    }, {});

    return {
      reportType: 'task_completion',
      generatedAt: new Date().toISOString(),
      projectId,
      dateRange,
      summary: {
        total: tasks.length,
        byStatus,
        byPriority,
        overdue: tasks.filter(t => this.isTaskOverdue(t)).length,
        completionRate: tasks.length > 0 
          ? Math.round(((byStatus.completed || 0) / tasks.length) * 100)
          : 0
      },
      tasks: taskDetails
    };
  }

  /**
   * 导出为 CSV
   */
  exportToCSV(reportData) {
    let csv = '';
    
    if (reportData.reportType === 'task_completion') {
      // 任务报表 CSV 头部
      csv = '任务ID,任务名称,类型,状态,优先级,进度,负责人,开始日期,截止日期,实际开始,实际完成,预估工时,实际工时,是否逾期\n';
      
      reportData.tasks.forEach(task => {
        csv += `${task.id},"${task.name}",${task.type},${task.status},${task.priority},${task.progress}%,"${task.assignee}",${task.startDate},${task.dueDate},${task.actualStartDate || ''},${task.actualEndDate || ''},${task.estimatedHours},${task.actualHours},${task.isOverdue ? '是' : '否'}\n`;
      });
    } else if (reportData.reportType === 'member_workload') {
      // 成员负载报表 CSV 头部
      csv = '成员ID,姓名,部门,角色,总任务数,进行中,已完成,逾期,预估工时,实际工时,效率\n';
      
      reportData.members.forEach(member => {
        csv += `${member.memberId},"${member.name}","${member.department}",${member.role},${member.workload.total},${member.workload.active},${member.workload.completed},${member.workload.overdue},${member.timeTracking.estimatedHours},${member.timeTracking.actualHours},${member.timeTracking.efficiency}%\n`;
      });
    }

    return csv;
  }

  /**
   * 导出为 JSON
   */
  exportToJSON(reportData) {
    return JSON.stringify(reportData, null, 2);
  }

  /**
   * 导出为 Markdown
   */
  exportToMarkdown(reportData) {
    let md = `# ${this.getReportName(reportData.reportType)}\n\n`;
    md += `生成时间: ${new Date(reportData.generatedAt).toLocaleString()}\n\n`;

    if (reportData.reportType === 'project_progress') {
      md += `## 项目信息\n\n`;
      md += `- **项目名称**: ${reportData.project.name}\n`;
      md += `- **项目进度**: ${reportData.project.progress}%\n`;
      md += `- **项目状态**: ${reportData.project.status}\n\n`;

      md += `## 任务统计\n\n`;
      md += `- 总任务数: ${reportData.summary.totalTasks}\n`;
      md += `- 已完成: ${reportData.summary.completedTasks}\n`;
      md += `- 进行中: ${reportData.summary.inProgressTasks}\n`;
      md += `- 待开始: ${reportData.summary.pendingTasks}\n`;
      md += `- 逾期任务: ${reportData.summary.overdueTasks}\n`;
      md += `- 完成率: ${reportData.summary.completionRate}%\n\n`;

      md += `## 阶段进度\n\n`;
      md += `| 阶段 | 进度 | 状态 | 任务数 |\n`;
      md += `|------|------|------|--------|\n`;
      reportData.phaseProgress.forEach(phase => {
        md += `| ${phase.name} | ${phase.progress}% | ${phase.status} | ${phase.completedTasks}/${phase.taskCount} |\n`;
      });
    }

    return md;
  }

  /**
   * 分析项目风险
   */
  analyzeRisks(project, tasks) {
    const risks = [];
    const today = new Date();

    // 检查逾期任务
    const overdueTasks = tasks.filter(t => this.isTaskOverdue(t));
    if (overdueTasks.length > 0) {
      risks.push({
        type: 'overdue',
        level: overdueTasks.length > 3 ? 'high' : 'medium',
        message: `有 ${overdueTasks.length} 个任务已逾期`,
        tasks: overdueTasks.map(t => t.id)
      });
    }

    // 检查进度延迟
    const projectEndDate = new Date(project.endDate);
    const daysRemaining = Math.ceil((projectEndDate - today) / (1000 * 60 * 60 * 24));
    const expectedProgress = 100 - (daysRemaining / Math.ceil((projectEndDate - new Date(project.startDate)) / (1000 * 60 * 60 * 24))) * 100;
    
    if (project.progress < expectedProgress - 10) {
      risks.push({
        type: 'schedule',
        level: 'high',
        message: `项目进度落后，当前 ${project.progress}%，预期 ${Math.round(expectedProgress)}%`
      });
    }

    // 检查资源负载
    const memberService = require('./member');
    const members = memberService.getProjectMembers(project.id);
    const overloadedMembers = members.filter(m => {
      const memberTasks = tasks.filter(t => t.assigneeId === m.id && t.status === 'in_progress');
      return memberTasks.length > 5;
    });

    if (overloadedMembers.length > 0) {
      risks.push({
        type: 'resource',
        level: 'medium',
        message: `${overloadedMembers.length} 位成员任务负载过重`
      });
    }

    return risks;
  }

  /**
   * 检查任务是否逾期
   */
  isTaskOverdue(task) {
    if (task.status === 'completed') return false;
    const deadline = new Date(task.dueDate || task.endDate);
    return deadline < new Date();
  }

  /**
   * 获取报表名称
   */
  getReportName(type) {
    const template = this.reportTemplates.get(type);
    return template ? template.name : '未知报表';
  }

  /**
   * 获取可用报表模板
   */
  getReportTemplates() {
    return Array.from(this.reportTemplates.entries()).map(([id, template]) => ({
      id,
      ...template
    }));
  }
}

module.exports = new ReportService();
