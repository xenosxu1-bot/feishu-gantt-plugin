/**
 * 数据导入导出服务
 */
class ImportExportService {
  constructor() {
    this.supportedFormats = ['json', 'csv', 'xlsx'];
  }

  /**
   * 导出项目数据
   */
  exportProject(projectId, format = 'json') {
    const projectService = require('./project');
    const taskService = require('./task');
    const memberService = require('./member');

    const project = projectService.getProject(projectId);
    if (!project) return null;

    const exportData = {
      project,
      tasks: taskService.getProjectTasks(projectId),
      members: memberService.getProjectMembers(projectId),
      exportInfo: {
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        format
      }
    };

    switch (format) {
      case 'json':
        return this.exportToJSON(exportData);
      case 'csv':
        return this.exportToCSV(exportData);
      default:
        return this.exportToJSON(exportData);
    }
  }

  /**
   * 导出为 JSON
   */
  exportToJSON(data) {
    return {
      contentType: 'application/json',
      filename: `project_${data.project.id}_${Date.now()}.json`,
      data: JSON.stringify(data, null, 2)
    };
  }

  /**
   * 导出为 CSV
   */
  exportToCSV(data) {
    let csv = '';

    // 项目信息
    csv += '# Project Information\n';
    csv += 'ID,Name,Description,Start Date,End Date,Status,Progress\n';
    csv += `${data.project.id},"${data.project.name}","${data.project.description}",${data.project.startDate},${data.project.endDate},${data.project.status},${data.project.progress}\n\n`;

    // 任务信息
    csv += '# Tasks\n';
    csv += 'ID,Name,Description,Type,Status,Priority,Progress,Start Date,End Date,Assignee ID,Estimated Hours,Actual Hours\n';
    data.tasks.forEach(task => {
      csv += `${task.id},"${task.name}","${task.description || ''}",${task.type},${task.status},${task.priority},${task.progress},${task.startDate},${task.endDate},${task.assigneeId || ''},${task.estimatedHours || 0},${task.actualHours || 0}\n`;
    });
    csv += '\n';

    // 成员信息
    csv += '# Members\n';
    csv += 'ID,Name,Email,Department,Role,Status\n';
    data.members.forEach(member => {
      csv += `${member.id},"${member.name}",${member.email},${member.department},${member.role},${member.status}\n`;
    });

    return {
      contentType: 'text/csv',
      filename: `project_${data.project.id}_${Date.now()}.csv`,
      data: csv
    };
  }

  /**
   * 导入项目数据
   */
  importProject(data, format = 'json') {
    try {
      let importData;

      switch (format) {
        case 'json':
          importData = JSON.parse(data);
          break;
        case 'csv':
          importData = this.parseCSV(data);
          break;
        default:
          throw new Error('不支持的格式');
      }

      return this.processImport(importData);
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 解析 CSV
   */
  parseCSV(csvData) {
    const lines = csvData.split('\n');
    const result = {
      project: {},
      tasks: [],
      members: []
    };

    let currentSection = null;
    let headers = [];

    lines.forEach(line => {
      line = line.trim();
      if (!line) return;

      // 识别章节
      if (line.startsWith('#')) {
        const section = line.replace('#', '').trim().toLowerCase();
        if (section.includes('project')) currentSection = 'project';
        else if (section.includes('task')) currentSection = 'tasks';
        else if (section.includes('member')) currentSection = 'members';
        headers = [];
        return;
      }

      // 解析头部
      if (line.includes('ID,Name')) {
        headers = line.split(',').map(h => h.trim());
        return;
      }

      // 解析数据行
      if (headers.length > 0 && currentSection) {
        const values = this.parseCSVLine(line);
        const obj = {};
        headers.forEach((header, index) => {
          const key = this.camelCase(header.replace(/\s+/g, '_'));
          obj[key] = values[index] || '';
        });

        if (currentSection === 'project') {
          result.project = obj;
        } else if (currentSection === 'tasks') {
          result.tasks.push(obj);
        } else if (currentSection === 'members') {
          result.members.push(obj);
        }
      }
    });

    return result;
  }

  /**
   * 解析 CSV 行（处理引号）
   */
  parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());

    return values;
  }

  /**
   * 处理导入数据
   */
  processImport(importData) {
    const projectService = require('./project');
    const taskService = require('./task');
    const memberService = require('./member');

    const results = {
      success: true,
      project: null,
      tasks: { created: 0, failed: 0 },
      members: { created: 0, failed: 0 },
      errors: []
    };

    // 创建项目
    try {
      if (importData.project) {
        results.project = projectService.createProject(importData.project);
      }
    } catch (error) {
      results.errors.push(`项目创建失败: ${error.message}`);
    }

    // 创建成员
    if (importData.members && Array.isArray(importData.members)) {
      importData.members.forEach(memberData => {
        try {
          memberService.createMember(memberData);
          results.members.created++;
        } catch (error) {
          results.members.failed++;
          results.errors.push(`成员 ${memberData.name} 创建失败: ${error.message}`);
        }
      });
    }

    // 创建任务
    if (importData.tasks && Array.isArray(importData.tasks)) {
      importData.tasks.forEach(taskData => {
        try {
          if (results.project) {
            taskData.projectId = results.project.id;
          }
          taskService.createTask(taskData);
          results.tasks.created++;
        } catch (error) {
          results.tasks.failed++;
          results.errors.push(`任务 ${taskData.name} 创建失败: ${error.message}`);
        }
      });
    }

    return results;
  }

  /**
   * 批量导入任务
   */
  batchImportTasks(projectId, tasksData) {
    const taskService = require('./task');
    const results = {
      success: [],
      failed: []
    };

    tasksData.forEach(taskData => {
      try {
        taskData.projectId = projectId;
        const task = taskService.createTask(taskData);
        results.success.push(task);
      } catch (error) {
        results.failed.push({
          data: taskData,
          error: error.message
        });
      }
    });

    return results;
  }

  /**
   * 批量导入成员
   */
  batchImportMembers(projectId, membersData) {
    const memberService = require('./member');
    const results = {
      success: [],
      failed: []
    };

    membersData.forEach(memberData => {
      try {
        const member = memberService.createMember(memberData);
        memberService.addMemberToProject(projectId, member.id, memberData.role || 'member');
        results.success.push(member);
      } catch (error) {
        results.failed.push({
          data: memberData,
          error: error.message
        });
      }
    });

    return results;
  }

  /**
   * 导出模板下载
   */
  getImportTemplate(type) {
    switch (type) {
      case 'tasks':
        return {
          contentType: 'text/csv',
          filename: 'tasks_import_template.csv',
          data: 'name,description,type,status,priority,startDate,endDate,assigneeId,estimatedHours\n示例任务,任务描述,task,pending,medium,2024-01-01,2024-01-10,member_id,8\n'
        };
      case 'members':
        return {
          contentType: 'text/csv',
          filename: 'members_import_template.csv',
          data: 'name,email,department,role,skills\n张三,zhangsan@example.com,技术部,member,"JavaScript,Node.js"\n'
        };
      default:
        return null;
    }
  }

  /**
   * 验证导入数据
   */
  validateImportData(data, type) {
    const errors = [];

    if (type === 'tasks') {
      if (!Array.isArray(data)) {
        errors.push('任务数据必须是数组');
        return errors;
      }

      data.forEach((task, index) => {
        if (!task.name) {
          errors.push(`第 ${index + 1} 行: 任务名称不能为空`);
        }
        if (!task.startDate || !task.endDate) {
          errors.push(`第 ${index + 1} 行: 开始日期和结束日期不能为空`);
        }
      });
    } else if (type === 'members') {
      if (!Array.isArray(data)) {
        errors.push('成员数据必须是数组');
        return errors;
      }

      data.forEach((member, index) => {
        if (!member.name) {
          errors.push(`第 ${index + 1} 行: 成员名称不能为空`);
        }
        if (!member.email) {
          errors.push(`第 ${index + 1} 行: 邮箱不能为空`);
        }
      });
    }

    return errors;
  }

  /**
   * 工具方法：转换为驼峰命名
   */
  camelCase(str) {
    return str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
  }
}

module.exports = new ImportExportService();
