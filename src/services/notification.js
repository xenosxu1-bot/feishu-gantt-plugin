/**
 * 通知和提醒服务
 */
class NotificationService {
  constructor() {
    this.notifications = new Map();
    this.reminders = new Map();
    this.userNotifications = new Map(); // userId -> Set(notificationIds)
    this.scheduledReminders = new Map();
    this.initScheduler();
  }

  initScheduler() {
    // 每分钟检查一次提醒
    setInterval(() => this.checkReminders(), 60000);
    // 每小时检查一次即将到期的任务
    setInterval(() => this.checkUpcomingDeadlines(), 3600000);
  }

  /**
   * 创建通知
   */
  createNotification(data) {
    const notification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: data.type, // task_assigned, task_due, task_completed, milestone_reached, etc.
      title: data.title,
      message: data.message,
      recipientId: data.recipientId,
      projectId: data.projectId,
      taskId: data.taskId,
      priority: data.priority || 'normal', // low, normal, high, urgent
      read: false,
      createdAt: new Date().toISOString(),
      readAt: null,
      actionUrl: data.actionUrl || '',
      metadata: data.metadata || {}
    };

    this.notifications.set(notification.id, notification);

    // 添加到用户的通知列表
    if (!this.userNotifications.has(data.recipientId)) {
      this.userNotifications.set(data.recipientId, new Set());
    }
    this.userNotifications.get(data.recipientId).add(notification.id);

    // 发送实时通知（如果用户在线）
    this.sendRealTimeNotification(notification);

    return notification;
  }

  /**
   * 获取用户通知
   */
  getUserNotifications(userId, options = {}) {
    const notificationIds = this.userNotifications.get(userId);
    if (!notificationIds) return [];

    let notifications = Array.from(notificationIds)
      .map(id => this.notifications.get(id))
      .filter(Boolean);

    // 过滤未读
    if (options.unreadOnly) {
      notifications = notifications.filter(n => !n.read);
    }

    // 按类型过滤
    if (options.type) {
      notifications = notifications.filter(n => n.type === options.type);
    }

    // 按时间排序
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // 分页
    if (options.limit) {
      const offset = options.offset || 0;
      notifications = notifications.slice(offset, offset + options.limit);
    }

    return notifications;
  }

  /**
   * 标记通知为已读
   */
  markAsRead(notificationId) {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.read = true;
      notification.readAt = new Date().toISOString();
      return notification;
    }
    return null;
  }

  /**
   * 标记所有通知为已读
   */
  markAllAsRead(userId) {
    const notificationIds = this.userNotifications.get(userId);
    if (!notificationIds) return 0;

    let count = 0;
    notificationIds.forEach(id => {
      const notification = this.notifications.get(id);
      if (notification && !notification.read) {
        notification.read = true;
        notification.readAt = new Date().toISOString();
        count++;
      }
    });

    return count;
  }

  /**
   * 删除通知
   */
  deleteNotification(notificationId) {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      // 从用户通知列表中移除
      const userNotifs = this.userNotifications.get(notification.recipientId);
      if (userNotifs) {
        userNotifs.delete(notificationId);
      }
      return this.notifications.delete(notificationId);
    }
    return false;
  }

  /**
   * 设置任务提醒
   */
  setTaskReminder(taskId, userId, reminderTime, message) {
    const reminder = {
      id: `reminder_${Date.now()}`,
      taskId,
      userId,
      reminderTime: new Date(reminderTime).toISOString(),
      message,
      sent: false,
      createdAt: new Date().toISOString()
    };

    this.reminders.set(reminder.id, reminder);
    return reminder;
  }

  /**
   * 检查并发送提醒
   */
  checkReminders() {
    const now = new Date().toISOString();
    
    this.reminders.forEach((reminder, id) => {
      if (!reminder.sent && reminder.reminderTime <= now) {
        this.sendReminderNotification(reminder);
        reminder.sent = true;
      }
    });
  }

  /**
   * 检查即将到期的任务
   */
  checkUpcomingDeadlines() {
    const taskService = require('./task');
    const upcomingTasks = taskService.getUpcomingTasks(2); // 2天内到期

    upcomingTasks.forEach(task => {
      // 通知负责人
      if (task.assigneeId) {
        this.createNotification({
          type: 'task_due_soon',
          title: '任务即将到期',
          message: `任务 "${task.name}" 将在2天内到期，请尽快完成`,
          recipientId: task.assigneeId,
          projectId: task.projectId,
          taskId: task.id,
          priority: 'high',
          actionUrl: `/tasks/${task.id}`
        });
      }
    });
  }

  /**
   * 发送提醒通知
   */
  sendReminderNotification(reminder) {
    const taskService = require('./task');
    const task = taskService.getTask(reminder.taskId);

    if (task) {
      this.createNotification({
        type: 'reminder',
        title: '任务提醒',
        message: reminder.message || `提醒：任务 "${task.name}"`,
        recipientId: reminder.userId,
        projectId: task.projectId,
        taskId: task.id,
        priority: 'normal',
        actionUrl: `/tasks/${task.id}`
      });
    }
  }

  /**
   * 发送实时通知（模拟WebSocket）
   */
  sendRealTimeNotification(notification) {
    // 这里可以集成WebSocket或飞书消息推送
    console.log(`[实时通知] 发送给 ${notification.recipientId}: ${notification.title}`);
    
    // 飞书消息推送
    this.sendFeishuNotification(notification);
  }

  /**
   * 发送飞书通知
   */
  async sendFeishuNotification(notification) {
    // 这里集成飞书API发送消息
    // 实际实现需要调用飞书开放平台API
    try {
      // const feishuService = require('./feishu');
      // await feishuService.sendMessage(notification.recipientId, {
      //   msg_type: 'text',
      //   content: {
      //     text: `${notification.title}\n${notification.message}`
      //   }
      // });
    } catch (error) {
      console.error('发送飞书通知失败:', error);
    }
  }

  /**
   * 任务分配通知
   */
  notifyTaskAssigned(task, assigneeId, assignerName) {
    return this.createNotification({
      type: 'task_assigned',
      title: '新任务分配',
      message: `${assignerName} 分配了任务 "${task.name}" 给你`,
      recipientId: assigneeId,
      projectId: task.projectId,
      taskId: task.id,
      priority: 'normal',
      actionUrl: `/tasks/${task.id}`
    });
  }

  /**
   * 任务完成通知
   */
  notifyTaskCompleted(task, completedBy) {
    // 通知项目相关人员
    const projectService = require('./project');
    const project = projectService.getProject(task.projectId);
    
    if (project && project.ownerId) {
      this.createNotification({
        type: 'task_completed',
        title: '任务已完成',
        message: `任务 "${task.name}" 已被 ${completedBy} 完成`,
        recipientId: project.ownerId,
        projectId: task.projectId,
        taskId: task.id,
        priority: 'normal'
      });
    }
  }

  /**
   * 里程碑达成通知
   */
  notifyMilestoneReached(project, milestone) {
    const memberService = require('./member');
    const members = memberService.getProjectMembers(project.id);

    members.forEach(member => {
      this.createNotification({
        type: 'milestone_reached',
        title: '🎉 里程碑达成',
        message: `项目 "${project.name}" 达成里程碑: ${milestone.name}`,
        recipientId: member.id,
        projectId: project.id,
        priority: 'high'
      });
    });
  }

  /**
   * 获取未读通知数量
   */
  getUnreadCount(userId) {
    const notifications = this.getUserNotifications(userId, { unreadOnly: true });
    return notifications.length;
  }

  /**
   * 获取通知统计
   */
  getNotificationStats(userId) {
    const allNotifications = this.getUserNotifications(userId);
    const unreadNotifications = allNotifications.filter(n => !n.read);

    return {
      total: allNotifications.length,
      unread: unreadNotifications.length,
      byType: allNotifications.reduce((acc, n) => {
        acc[n.type] = (acc[n.type] || 0) + 1;
        return acc;
      }, {})
    };
  }
}

module.exports = new NotificationService();
