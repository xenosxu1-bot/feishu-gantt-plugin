/**
 * 项目成员模型
 */
class Member {
  constructor(data = {}) {
    this.id = data.id || `member_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.name = data.name || '';
    this.avatar = data.avatar || '';
    this.email = data.email || '';
    this.phone = data.phone || '';
    this.department = data.department || '';
    this.role = data.role || 'member'; // admin, manager, member, viewer
    this.status = data.status || 'active'; // active, inactive
    this.joinDate = data.joinDate || new Date().toISOString().split('T')[0];
    this.feishuId = data.feishuId || ''; // 飞书用户ID
    this.skills = data.skills || [];
    this.workload = data.workload || 100; // 工作负载百分比
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  /**
   * 更新成员信息
   */
  update(data) {
    Object.assign(this, data);
    this.updatedAt = new Date().toISOString();
    return this;
  }

  /**
   * 转换为JSON
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      avatar: this.avatar,
      email: this.email,
      phone: this.phone,
      department: this.department,
      role: this.role,
      status: this.status,
      joinDate: this.joinDate,
      feishuId: this.feishuId,
      skills: this.skills,
      workload: this.workload,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Member;
