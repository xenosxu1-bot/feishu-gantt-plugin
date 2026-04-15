const moment = require('moment');

class Project {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.name = data.name || '';
    this.description = data.description || '';
    this.startDate = data.startDate || moment().format('YYYY-MM-DD');
    this.endDate = data.endDate || moment().add(30, 'days').format('YYYY-MM-DD');
    this.status = data.status || 'planning';
    this.phases = data.phases || [];
    this.milestones = data.milestones || [];
    this.createdAt = data.createdAt || moment().format('YYYY-MM-DD HH:mm:ss');
    this.updatedAt = data.updatedAt || moment().format('YYYY-MM-DD HH:mm:ss');
    this.ownerId = data.ownerId || '';
    this.members = data.members || [];
  }

  generateId() {
    return 'proj_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  addPhase(phase) {
    const newPhase = {
      id: 'phase_' + Date.now(),
      name: phase.name,
      startDate: phase.startDate,
      endDate: phase.endDate,
      progress: phase.progress || 0,
      status: phase.status || 'pending',
      tasks: phase.tasks || [],
      color: phase.color || this.getRandomColor()
    };
    this.phases.push(newPhase);
    this.updateTimestamp();
    return newPhase;
  }

  addMilestone(milestone) {
    const newMilestone = {
      id: 'ms_' + Date.now(),
      name: milestone.name,
      date: milestone.date,
      type: milestone.type || 'normal',
      description: milestone.description || '',
      status: milestone.status || 'pending'
    };
    this.milestones.push(newMilestone);
    this.updateTimestamp();
    return newMilestone;
  }

  updatePhase(phaseId, updates) {
    const phaseIndex = this.phases.findIndex(p => p.id === phaseId);
    if (phaseIndex !== -1) {
      this.phases[phaseIndex] = { ...this.phases[phaseIndex], ...updates };
      this.updateTimestamp();
      return this.phases[phaseIndex];
    }
    return null;
  }

  updateMilestone(milestoneId, updates) {
    const milestoneIndex = this.milestones.findIndex(m => m.id === milestoneId);
    if (milestoneIndex !== -1) {
      this.milestones[milestoneIndex] = { ...this.milestones[milestoneIndex], ...updates };
      this.updateTimestamp();
      return this.milestones[milestoneIndex];
    }
    return null;
  }

  getPhaseById(phaseId) {
    return this.phases.find(p => p.id === phaseId);
  }

  getMilestoneById(milestoneId) {
    return this.milestones.find(m => m.id === milestoneId);
  }

  deletePhase(phaseId) {
    const index = this.phases.findIndex(p => p.id === phaseId);
    if (index !== -1) {
      this.phases.splice(index, 1);
      this.updateTimestamp();
      return true;
    }
    return false;
  }

  deleteMilestone(milestoneId) {
    const index = this.milestones.findIndex(m => m.id === milestoneId);
    if (index !== -1) {
      this.milestones.splice(index, 1);
      this.updateTimestamp();
      return true;
    }
    return false;
  }

  calculateProgress() {
    if (this.phases.length === 0) return 0;
    const totalProgress = this.phases.reduce((sum, phase) => sum + (phase.progress || 0), 0);
    return Math.round(totalProgress / this.phases.length);
  }

  getGanttData() {
    const startDate = moment(this.startDate);
    const endDate = moment(this.endDate);
    const totalDays = endDate.diff(startDate, 'days');

    return {
      projectId: this.id,
      projectName: this.name,
      totalDays: totalDays,
      startDate: this.startDate,
      endDate: this.endDate,
      phases: this.phases.map(phase => ({
        ...phase,
        startOffset: moment(phase.startDate).diff(startDate, 'days'),
        duration: moment(phase.endDate).diff(moment(phase.startDate), 'days')
      })),
      milestones: this.milestones.map(milestone => ({
        ...milestone,
        offset: moment(milestone.date).diff(startDate, 'days')
      }))
    };
  }

  updateTimestamp() {
    this.updatedAt = moment().format('YYYY-MM-DD HH:mm:ss');
  }

  getRandomColor() {
    const colors = ['#4A90E2', '#7B68EE', '#50C878', '#FF6B6B', '#FFA07A', '#20B2AA', '#DA70D6', '#FFD700'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      startDate: this.startDate,
      endDate: this.endDate,
      status: this.status,
      phases: this.phases,
      milestones: this.milestones,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      ownerId: this.ownerId,
      members: this.members,
      progress: this.calculateProgress()
    };
  }
}

module.exports = Project;
