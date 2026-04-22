/**
 * 任务模型
 */
class Task {
  constructor(data = {}) {
    this.id = data.id || `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.projectId = data.projectId || '';
    this.name = data.name || '';
    this.description = data.description || '';
    this.type = data.type || 'task'; // task, milestone, bug, feature
    this.status = data.status || 'pending'; // pending, in_progress, completed, cancelled
    this.priority = data.priority || 'medium'; // low, medium, high, urgent
    this.progress = data.progress || 0;
    
    // 时间相关
    this.startDate = data.startDate || '';
    this.endDate = data.endDate || '';
    this.dueDate = data.dueDate || '';
    this.actualStartDate = data.actualStartDate || '';
    this.actualEndDate = data.actualEndDate || '';
    
    // 负责人和参与者
    this.assigneeId = data.assigneeId || ''; // 主要负责人
    this.participantIds = data.participantIds || []; // 参与者
    this.reviewerId = data.reviewerId || ''; // 审核人
    
    // 任务关系
    this.parentId = data.parentId || ''; // 父任务ID
    this.subTaskIds = data.subTaskIds || []; // 子任务ID列表
    this.dependsOn = data.dependsOn || []; // 依赖的任务ID
    this.blocks = data.blocks || []; // 阻塞的任务ID
    
    // 预估和实际工时
    this.estimatedHours = data.estimatedHours || 0;
    this.actualHours = data.actualHours || 0;
    
    // 标签和分类
    this.tags = data.tags || [];
    this.category = data.category || '';
    
    // 附件和评论
    this.attachments = data.attachments || [];
    this.comments = data.comments || [];
    
    // 提醒设置
    this.reminders = data.reminders || [];
    
    this.createdBy = data.createdBy || '';
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  /**
   * 更新任务
   */
  update(data) {
    Object.assign(this, data);
    this.updatedAt = new Date().toISOString();
    return this;
  }

  /**
   * 添加子任务
   */
  addSubTask(taskId) {
    if (!this.subTaskIds.includes(taskId)) {
      this.subTaskIds.push(taskId);
      this.updatedAt = new Date().toISOString();
    }
    return this;
  }

  /**
   * 添加评论
   */
  addComment(comment) {
    this.comments.push({
      id: `comment_${Date.now()}`,
      content: comment.content,
      authorId: comment.authorId,
      authorName: comment.authorName,
      createdAt: new Date().toISOString()
    });
    this.updatedAt = new Date().toISOString();
    return this;
  }

  /**
   * 添加附件
   */
  addAttachment(attachment) {
    this.attachments.push({
      id: `attachment_${Date.now()}`,
      name: attachment.name,
      url: attachment.url,
      size: attachment.size,
      type: attachment.type,
      uploadedBy: attachment.uploadedBy,
      uploadedAt: new Date().toISOString()
    });
    this.updatedAt = new Date().toISOString();
    return this;
  }

  /**
   * 设置提醒
   */
  setReminder(reminder) {
    this.reminders.push({
      id: `reminder_${Date.now()}`,
      type: reminder.type, // due_date, custom
      time: reminder.time,
      message: reminder.message,
      notifyTo: reminder.notifyTo || [],
      enabled: true
    });
    this.updatedAt = new Date().toISOString();
    return this;
  }

  /**
   * 更新进度
   */
  updateProgress(progress) {
    this.progress = Math.min(100, Math.max(0, progress));
    if (this.progress === 100) {
      this.status = 'completed';
      this.actualEndDate = new Date().toISOString().split('T')[0];
    } else if (this.progress > 0) {
      this.status = 'in_progress';
      if (!this.actualStartDate) {
        this.actualStartDate = new Date().toISOString().split('T')[0];
      }
    }
    this.updatedAt = new Date().toISOString();
    return this;
  }

  /**
   * 转换为JSON
   */
  toJSON() {
    return {
      id: this.id,
      projectId: this.projectId,
      name: this.name,
      description: this.description,
      type: this.type,
      status: this.status,
      priority: this.priority,
      progress: this.progress,
      startDate: this.startDate,
      endDate: this.endDate,
      dueDate: this.dueDate,
      actualStartDate: this.actualStartDate,
      actualEndDate: this.actualEndDate,
      assigneeId: this.assigneeId,
      participantIds: this.participantIds,
      reviewerId: this.reviewerId,
      parentId: this.parentId,
      subTaskIds: this.subTaskIds,
      dependsOn: this.dependsOn,
      blocks: this.blocks,
      estimatedHours: this.estimatedHours,
      actualHours: this.actualHours,
      tags: this.tags,
      category: this.category,
      attachments: this.attachments,
      comments: this.comments,
      reminders: this.reminders,
      createdBy: this.createdBy,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Task;
