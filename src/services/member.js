const Member = require('../models/member');

/**
 * 成员服务
 */
class MemberService {
  constructor() {
    this.members = new Map();
    this.projectMembers = new Map(); // projectId -> Set(memberIds)
    this.loadSampleData();
  }

  loadSampleData() {
    // 创建示例成员
    const members = [
      {
        name: '张三',
        email: 'zhangsan@example.com',
        department: '技术部',
        role: 'manager',
        skills: ['JavaScript', 'Node.js', 'React'],
        feishuId: 'zhangsan_feishu'
      },
      {
        name: '李四',
        email: 'lisi@example.com',
        department: '技术部',
        role: 'member',
        skills: ['Python', 'Java', 'Database'],
        feishuId: 'lisi_feishu'
      },
      {
        name: '王五',
        email: 'wangwu@example.com',
        department: '产品部',
        role: 'member',
        skills: ['Product Design', 'UX', 'Data Analysis'],
        feishuId: 'wangwu_feishu'
      },
      {
        name: '赵六',
        email: 'zhaoliu@example.com',
        department: '测试部',
        role: 'member',
        skills: ['Testing', 'Automation', 'QA'],
        feishuId: 'zhaoliu_feishu'
      }
    ];

    members.forEach(data => {
      const member = new Member(data);
      this.members.set(member.id, member);
    });
  }

  /**
   * 获取所有成员
   */
  getAllMembers() {
    return Array.from(this.members.values()).map(m => m.toJSON());
  }

  /**
   * 获取成员详情
   */
  getMember(memberId) {
    const member = this.members.get(memberId);
    return member ? member.toJSON() : null;
  }

  /**
   * 创建成员
   */
  createMember(data) {
    const member = new Member(data);
    this.members.set(member.id, member);
    return member.toJSON();
  }

  /**
   * 更新成员
   */
  updateMember(memberId, data) {
    const member = this.members.get(memberId);
    if (!member) return null;
    
    member.update(data);
    return member.toJSON();
  }

  /**
   * 删除成员
   */
  deleteMember(memberId) {
    return this.members.delete(memberId);
  }

  /**
   * 添加成员到项目
   */
  addMemberToProject(projectId, memberId, role = 'member') {
    if (!this.projectMembers.has(projectId)) {
      this.projectMembers.set(projectId, new Map());
    }
    
    const projectMemberMap = this.projectMembers.get(projectId);
    projectMemberMap.set(memberId, {
      role,
      joinDate: new Date().toISOString().split('T')[0]
    });
    
    return true;
  }

  /**
   * 从项目中移除成员
   */
  removeMemberFromProject(projectId, memberId) {
    const projectMemberMap = this.projectMembers.get(projectId);
    if (projectMemberMap) {
      return projectMemberMap.delete(memberId);
    }
    return false;
  }

  /**
   * 获取项目成员
   */
  getProjectMembers(projectId) {
    const projectMemberMap = this.projectMembers.get(projectId);
    if (!projectMemberMap) return [];
    
    const members = [];
    projectMemberMap.forEach((info, memberId) => {
      const member = this.members.get(memberId);
      if (member) {
        members.push({
          ...member.toJSON(),
          projectRole: info.role,
          projectJoinDate: info.joinDate
        });
      }
    });
    
    return members;
  }

  /**
   * 按部门获取成员
   */
  getMembersByDepartment(department) {
    return this.getAllMembers().filter(m => m.department === department);
  }

  /**
   * 按技能搜索成员
   */
  searchMembersBySkill(skill) {
    return this.getAllMembers().filter(m => 
      m.skills.some(s => s.toLowerCase().includes(skill.toLowerCase()))
    );
  }

  /**
   * 获取成员工作负载
   */
  getMemberWorkload(memberId) {
    const member = this.members.get(memberId);
    if (!member) return null;
    
    // 这里可以集成任务服务获取实际工作量
    return {
      memberId,
      workload: member.workload,
      activeProjects: this.getMemberActiveProjects(memberId).length,
      completedTasks: 0, // 需要从任务服务获取
      pendingTasks: 0    // 需要从任务服务获取
    };
  }

  /**
   * 获取成员参与的项目
   */
  getMemberActiveProjects(memberId) {
    const projects = [];
    this.projectMembers.forEach((memberMap, projectId) => {
      if (memberMap.has(memberId)) {
        projects.push(projectId);
      }
    });
    return projects;
  }
}

module.exports = new MemberService();
