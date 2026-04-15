const Project = require('../models/project');

class ProjectService {
  constructor() {
    this.projects = new Map();
    this.loadSampleData();
  }

  loadSampleData() {
    const sampleProject = new Project({
      name: '新产品开发项目',
      description: '开发一款新的移动应用产品',
      startDate: '2024-01-01',
      endDate: '2024-03-31',
      ownerId: 'user_001'
    });

    sampleProject.addPhase({
      name: '需求分析',
      startDate: '2024-01-01',
      endDate: '2024-01-15',
      progress: 100,
      status: 'completed'
    });

    sampleProject.addPhase({
      name: 'UI设计',
      startDate: '2024-01-10',
      endDate: '2024-01-31',
      progress: 80,
      status: 'in_progress'
    });

    sampleProject.addPhase({
      name: '前端开发',
      startDate: '2024-02-01',
      endDate: '2024-02-28',
      progress: 30,
      status: 'in_progress'
    });

    sampleProject.addPhase({
      name: '后端开发',
      startDate: '2024-02-01',
      endDate: '2024-03-15',
      progress: 20,
      status: 'in_progress'
    });

    sampleProject.addPhase({
      name: '测试阶段',
      startDate: '2024-03-01',
      endDate: '2024-03-20',
      progress: 0,
      status: 'pending'
    });

    sampleProject.addPhase({
      name: '部署上线',
      startDate: '2024-03-21',
      endDate: '2024-03-31',
      progress: 0,
      status: 'pending'
    });

    sampleProject.addMilestone({
      name: '需求评审完成',
      date: '2024-01-15',
      type: 'critical',
      description: '需求文档评审通过'
    });

    sampleProject.addMilestone({
      name: '设计稿交付',
      date: '2024-01-31',
      type: 'critical',
      description: 'UI设计稿最终确认'
    });

    sampleProject.addMilestone({
      name: 'Alpha版本',
      date: '2024-02-28',
      type: 'important',
      description: '内部测试版本发布'
    });

    sampleProject.addMilestone({
      name: '正式上线',
      date: '2024-03-31',
      type: 'critical',
      description: '产品正式发布'
    });

    this.projects.set(sampleProject.id, sampleProject);
  }

  createProject(data) {
    const project = new Project(data);
    this.projects.set(project.id, project);
    return project;
  }

  getProject(projectId) {
    return this.projects.get(projectId);
  }

  getAllProjects() {
    return Array.from(this.projects.values());
  }

  updateProject(projectId, updates) {
    const project = this.projects.get(projectId);
    if (project) {
      Object.assign(project, updates);
      project.updateTimestamp();
      return project;
    }
    return null;
  }

  deleteProject(projectId) {
    return this.projects.delete(projectId);
  }

  addPhase(projectId, phaseData) {
    const project = this.projects.get(projectId);
    if (project) {
      return project.addPhase(phaseData);
    }
    return null;
  }

  updatePhase(projectId, phaseId, updates) {
    const project = this.projects.get(projectId);
    if (project) {
      return project.updatePhase(phaseId, updates);
    }
    return null;
  }

  deletePhase(projectId, phaseId) {
    const project = this.projects.get(projectId);
    if (project) {
      return project.deletePhase(phaseId);
    }
    return false;
  }

  addMilestone(projectId, milestoneData) {
    const project = this.projects.get(projectId);
    if (project) {
      return project.addMilestone(milestoneData);
    }
    return null;
  }

  updateMilestone(projectId, milestoneId, updates) {
    const project = this.projects.get(projectId);
    if (project) {
      return project.updateMilestone(milestoneId, updates);
    }
    return null;
  }

  deleteMilestone(projectId, milestoneId) {
    const project = this.projects.get(projectId);
    if (project) {
      return project.deleteMilestone(milestoneId);
    }
    return false;
  }

  getGanttData(projectId) {
    const project = this.projects.get(projectId);
    if (project) {
      return project.getGanttData();
    }
    return null;
  }

  getProjectsByOwner(ownerId) {
    return Array.from(this.projects.values()).filter(p => p.ownerId === ownerId);
  }
}

module.exports = new ProjectService();
