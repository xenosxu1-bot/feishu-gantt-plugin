/**
 * 多项目对比服务
 */
class ComparisonService {
  constructor() {
    this.comparisonCache = new Map();
  }

  /**
   * 对比多个项目
   */
  compareProjects(projectIds, options = {}) {
    const projectService = require('./project');
    const taskService = require('./task');
    const memberService = require('./member');

    const projects = projectIds.map(id => projectService.getProject(id)).filter(Boolean);
    
    if (projects.length === 0) {
      return null;
    }

    const comparison = {
      projects: [],
      summary: {},
      charts: {},
      analysis: {}
    };

    // 收集每个项目的数据
    projects.forEach(project => {
      const tasks = taskService.getProjectTasks(project.id);
      const members = memberService.getProjectMembers(project.id);
      const taskStats = taskService.getTaskStats(project.id);

      comparison.projects.push({
        id: project.id,
        name: project.name,
        status: project.status,
        progress: project.progress,
        startDate: project.startDate,
        endDate: project.endDate,
        duration: this.calculateDuration(project.startDate, project.endDate),
        members: members.length,
        tasks: {
          total: tasks.length,
          completed: taskStats.byStatus.completed || 0,
          inProgress: taskStats.byStatus.in_progress || 0,
          pending: taskStats.byStatus.pending || 0,
          overdue: taskStats.overdueTasks
        },
        completionRate: taskStats.completionRate,
        phases: project.phases.length,
        milestones: project.milestones.length
      });
    });

    // 生成汇总统计
    comparison.summary = this.generateSummary(comparison.projects);

    // 生成图表数据
    comparison.charts = this.generateChartData(comparison.projects);

    // 生成分析洞察
    comparison.analysis = this.generateAnalysis(comparison.projects);

    return comparison;
  }

  /**
   * 计算项目持续时间
   */
  calculateDuration(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return {
      days,
      weeks: Math.ceil(days / 7),
      months: Math.ceil(days / 30)
    };
  }

  /**
   * 生成汇总统计
   */
  generateSummary(projects) {
    const totalProjects = projects.length;
    const completedProjects = projects.filter(p => p.status === 'completed').length;
    const activeProjects = projects.filter(p => p.status === 'in_progress').length;

    const avgProgress = projects.length > 0
      ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
      : 0;

    const avgCompletionRate = projects.length > 0
      ? Math.round(projects.reduce((sum, p) => sum + p.completionRate, 0) / projects.length)
      : 0;

    const totalTasks = projects.reduce((sum, p) => sum + p.tasks.total, 0);
    const totalCompletedTasks = projects.reduce((sum, p) => sum + p.tasks.completed, 0);
    const totalOverdueTasks = projects.reduce((sum, p) => sum + p.tasks.overdue, 0);

    // 找出最佳和最差项目
    const sortedByProgress = [...projects].sort((a, b) => b.progress - a.progress);
    const bestProject = sortedByProgress[0];
    const worstProject = sortedByProgress[sortedByProgress.length - 1];

    return {
      totalProjects,
      completedProjects,
      activeProjects,
      avgProgress,
      avgCompletionRate,
      totalTasks,
      totalCompletedTasks,
      totalOverdueTasks,
      overallCompletionRate: totalTasks > 0 ? Math.round((totalCompletedTasks / totalTasks) * 100) : 0,
      bestProject: bestProject ? { id: bestProject.id, name: bestProject.name, progress: bestProject.progress } : null,
      worstProject: worstProject ? { id: worstProject.id, name: worstProject.name, progress: worstProject.progress } : null
    };
  }

  /**
   * 生成图表数据
   */
  generateChartData(projects) {
    // 进度对比数据
    const progressComparison = {
      labels: projects.map(p => p.name),
      datasets: [{
        label: '项目进度 (%)',
        data: projects.map(p => p.progress),
        backgroundColor: projects.map(p => this.getProgressColor(p.progress))
      }]
    };

    // 任务状态分布
    const taskStatusDistribution = {
      labels: ['已完成', '进行中', '待开始', '已逾期'],
      datasets: projects.map(p => ({
        label: p.name,
        data: [p.tasks.completed, p.tasks.inProgress, p.tasks.pending, p.tasks.overdue]
      }))
    };

    // 完成率对比
    const completionRateComparison = {
      labels: projects.map(p => p.name),
      datasets: [{
        label: '任务完成率 (%)',
        data: projects.map(p => p.completionRate),
        backgroundColor: 'rgba(54, 162, 235, 0.5)'
      }]
    };

    // 时间线对比
    const timelineComparison = projects.map(p => ({
      name: p.name,
      start: p.startDate,
      end: p.endDate,
      duration: p.duration.days
    }));

    // 资源分配对比
    const resourceComparison = {
      labels: projects.map(p => p.name),
      datasets: [{
        label: '团队成员数',
        data: projects.map(p => p.members),
        backgroundColor: 'rgba(255, 206, 86, 0.5)'
      }]
    };

    return {
      progressComparison,
      taskStatusDistribution,
      completionRateComparison,
      timelineComparison,
      resourceComparison
    };
  }

  /**
   * 生成分析洞察
   */
  generateAnalysis(projects) {
    const insights = [];
    const risks = [];
    const recommendations = [];

    // 分析进度差异
    const progressValues = projects.map(p => p.progress);
    const avgProgress = progressValues.reduce((a, b) => a + b, 0) / progressValues.length;
    const maxProgress = Math.max(...progressValues);
    const minProgress = Math.min(...progressValues);

    if (maxProgress - minProgress > 30) {
      insights.push({
        type: 'progress_gap',
        message: `项目进度差异较大，最高 ${maxProgress}% 与最低 ${minProgress}% 相差 ${maxProgress - minProgress}%`,
        severity: 'warning'
      });
    }

    // 分析逾期任务
    projects.forEach(project => {
      if (project.tasks.overdue > 3) {
        risks.push({
          type: 'overdue_tasks',
          projectId: project.id,
          projectName: project.name,
          message: `项目 "${project.name}" 有 ${project.tasks.overdue} 个逾期任务，需要重点关注`,
          severity: 'high'
        });
      }
    });

    // 分析资源分配
    const avgMembers = projects.reduce((sum, p) => sum + p.members, 0) / projects.length;
    projects.forEach(project => {
      if (project.members < avgMembers / 2) {
        recommendations.push({
          type: 'resource_allocation',
          projectId: project.id,
          projectName: project.name,
          message: `项目 "${project.name}" 团队成员较少，建议增加人手`,
          severity: 'info'
        });
      }
    });

    // 分析完成率
    const lowCompletionProjects = projects.filter(p => p.completionRate < 50);
    if (lowCompletionProjects.length > 0) {
      insights.push({
        type: 'low_completion',
        message: `有 ${lowCompletionProjects.length} 个项目任务完成率低于 50%`,
        projects: lowCompletionProjects.map(p => p.name),
        severity: 'warning'
      });
    }

    // 生成建议
    if (risks.length > 0) {
      recommendations.push({
        type: 'risk_mitigation',
        message: '建议优先处理高风险项目的逾期任务',
        severity: 'high'
      });
    }

    return {
      insights,
      risks,
      recommendations,
      summary: this.generateAnalysisSummary(projects, insights, risks)
    };
  }

  /**
   * 生成分析摘要
   */
  generateAnalysisSummary(projects, insights, risks) {
    const totalProjects = projects.length;
    const healthyProjects = projects.filter(p => 
      p.progress >= 50 && p.tasks.overdue <= 2
    ).length;

    return {
      totalProjects,
      healthyProjects,
      atRiskProjects: totalProjects - healthyProjects,
      totalInsights: insights.length,
      totalRisks: risks.length,
      overallHealth: healthyProjects / totalProjects > 0.7 ? 'good' : 'warning'
    };
  }

  /**
   * 获取进度颜色
   */
  getProgressColor(progress) {
    if (progress >= 80) return 'rgba(75, 192, 192, 0.5)';
    if (progress >= 50) return 'rgba(54, 162, 235, 0.5)';
    if (progress >= 30) return 'rgba(255, 206, 86, 0.5)';
    return 'rgba(255, 99, 132, 0.5)';
  }

  /**
   * 导出对比报告
   */
  exportComparisonReport(projectIds, format = 'json') {
    const comparison = this.compareProjects(projectIds);
    
    if (!comparison) return null;

    switch (format) {
      case 'json':
        return {
          contentType: 'application/json',
          filename: `project_comparison_${Date.now()}.json`,
          data: JSON.stringify(comparison, null, 2)
        };
      case 'csv':
        return this.exportComparisonToCSV(comparison);
      case 'html':
        return this.exportComparisonToHTML(comparison);
      default:
        return null;
    }
  }

  /**
   * 导出对比为 CSV
   */
  exportComparisonToCSV(comparison) {
    let csv = 'Project Comparison Report\n\n';
    
    csv += 'Project Name,Status,Progress,Completion Rate,Tasks Total,Tasks Completed,Tasks Overdue,Members,Duration (Days)\n';
    comparison.projects.forEach(p => {
      csv += `"${p.name}",${p.status},${p.progress}%,${p.completionRate}%,${p.tasks.total},${p.tasks.completed},${p.tasks.overdue},${p.members},${p.duration.days}\n`;
    });

    csv += '\nSummary\n';
    csv += `Total Projects,${comparison.summary.totalProjects}\n`;
    csv += `Average Progress,${comparison.summary.avgProgress}%\n`;
    csv += `Average Completion Rate,${comparison.summary.avgCompletionRate}%\n`;
    csv += `Total Tasks,${comparison.summary.totalTasks}\n`;
    csv += `Total Overdue Tasks,${comparison.summary.totalOverdueTasks}\n`;

    return {
      contentType: 'text/csv',
      filename: `project_comparison_${Date.now()}.csv`,
      data: csv
    };
  }

  /**
   * 导出对比为 HTML
   */
  exportComparisonToHTML(comparison) {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Project Comparison Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    table { border-collapse: collapse; width: 100%; margin: 20px 0; }
    th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
    th { background-color: #4CAF50; color: white; }
    tr:nth-child(even) { background-color: #f2f2f2; }
    .summary { background-color: #e7f3fe; padding: 15px; margin: 20px 0; border-radius: 5px; }
    .risk { background-color: #ffebee; padding: 10px; margin: 10px 0; border-left: 4px solid #f44336; }
    .insight { background-color: #fff3e0; padding: 10px; margin: 10px 0; border-left: 4px solid #ff9800; }
  </style>
</head>
<body>
  <h1>项目对比报告</h1>
  <p>生成时间: ${new Date().toLocaleString()}</p>
  
  <div class="summary">
    <h2>汇总</h2>
    <p>总项目数: ${comparison.summary.totalProjects}</p>
    <p>平均进度: ${comparison.summary.avgProgress}%</p>
    <p>平均完成率: ${comparison.summary.avgCompletionRate}%</p>
    <p>总任务数: ${comparison.summary.totalTasks}</p>
  </div>

  <h2>项目详情</h2>
  <table>
    <tr>
      <th>项目名称</th>
      <th>状态</th>
      <th>进度</th>
      <th>完成率</th>
      <th>任务总数</th>
      <th>已完成</th>
      <th>逾期</th>
    </tr>
    ${comparison.projects.map(p => `
    <tr>
      <td>${p.name}</td>
      <td>${p.status}</td>
      <td>${p.progress}%</td>
      <td>${p.completionRate}%</td>
      <td>${p.tasks.total}</td>
      <td>${p.tasks.completed}</td>
      <td>${p.tasks.overdue}</td>
    </tr>
    `).join('')}
  </table>

  <h2>分析洞察</h2>
  ${comparison.analysis.insights.map(i => `
    <div class="insight">${i.message}</div>
  `).join('')}

  <h2>风险警告</h2>
  ${comparison.analysis.risks.map(r => `
    <div class="risk">${r.message}</div>
  `).join('')}
</body>
</html>`;

    return {
      contentType: 'text/html',
      filename: `project_comparison_${Date.now()}.html`,
      data: html
    };
  }
}

module.exports = new ComparisonService();
