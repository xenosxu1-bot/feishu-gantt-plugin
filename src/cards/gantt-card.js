const moment = require('moment');

class GanttCardBuilder {
  static buildGanttCard(project) {
    const ganttData = project.getGanttData();
    const timeline = this.generateTimeline(ganttData);
    
    return {
      "config": {
        "wide_screen_mode": true
      },
      "elements": [
        {
          "tag": "div",
          "text": {
            "content": `📊 **${project.name}**`,
            "tag": "lark_md"
          }
        },
        {
          "tag": "div",
          "fields": [
            {
              "is_short": true,
              "text": {
                "content": `**开始时间**\n${project.startDate}`,
                "tag": "lark_md"
              }
            },
            {
              "is_short": true,
              "text": {
                "content": `**结束时间**\n${project.endDate}`,
                "tag": "lark_md"
              }
            },
            {
              "is_short": true,
              "text": {
                "content": `**总体进度**\n${project.calculateProgress()}%`,
                "tag": "lark_md"
              }
            },
            {
              "is_short": true,
              "text": {
                "content": `**项目状态**\n${this.getStatusText(project.status)}`,
                "tag": "lark_md"
              }
            }
          ]
        },
        {
          "tag": "hr"
        },
        {
          "tag": "div",
          "text": {
            "content": "**📅 时间线**",
            "tag": "lark_md"
          }
        },
        {
          "tag": "div",
          "text": {
            "content": timeline,
            "tag": "lark_md"
          }
        },
        {
          "tag": "hr"
        },
        {
          "tag": "div",
          "text": {
            "content": "**📋 项目阶段**",
            "tag": "lark_md"
          }
        },
        ...this.buildPhasesElements(project.phases),
        {
          "tag": "hr"
        },
        {
          "tag": "div",
          "text": {
            "content": "**🎯 关键节点**",
            "tag": "lark_md"
          }
        },
        ...this.buildMilestonesElements(project.milestones),
        {
          "tag": "hr"
        },
        {
          "tag": "action",
          "actions": [
            {
              "tag": "button",
              "text": {
                "content": "添加阶段",
                "tag": "plain_text"
              },
              "type": "primary",
              "value": {
                "action": "add_phase",
                "project_id": project.id
              }
            },
            {
              "tag": "button",
              "text": {
                "content": "添加节点",
                "tag": "plain_text"
              },
              "type": "default",
              "value": {
                "action": "add_milestone",
                "project_id": project.id
              }
            },
            {
              "tag": "button",
              "text": {
                "content": "更新进度",
                "tag": "plain_text"
              },
              "type": "default",
              "value": {
                "action": "update_progress",
                "project_id": project.id
              }
            }
          ]
        }
      ]
    };
  }

  static generateTimeline(ganttData) {
    const startDate = moment(ganttData.startDate);
    const endDate = moment(ganttData.endDate);
    const totalDays = ganttData.totalDays;
    
    let timeline = `总工期: ${totalDays}天\n`;
    timeline += `时间范围: ${ganttData.startDate} ~ ${ganttData.endDate}\n\n`;
    
    const weeks = Math.ceil(totalDays / 7);
    timeline += `周数: ${weeks}周\n`;
    
    return timeline;
  }

  static buildPhasesElements(phases) {
    return phases.map(phase => ({
      "tag": "div",
      "fields": [
        {
          "is_short": false,
          "text": {
            "content": `**${phase.name}**\n${phase.startDate} ~ ${phase.endDate}`,
            "tag": "lark_md"
          }
        },
        {
          "is_short": true,
          "text": {
            "content": `进度: ${phase.progress}%\n${this.buildProgressBar(phase.progress)}`,
            "tag": "lark_md"
          }
        },
        {
          "is_short": true,
          "text": {
            "content": `状态: ${this.getStatusText(phase.status)}`,
            "tag": "lark_md"
          }
        }
      ]
    }));
  }

  static buildMilestonesElements(milestones) {
    return milestones.map(milestone => ({
      "tag": "div",
      "fields": [
        {
          "is_short": true,
          "text": {
            "content": `${this.getMilestoneIcon(milestone.type)} **${milestone.name}**`,
            "tag": "lark_md"
          }
        },
        {
          "is_short": true,
          "text": {
            "content": `📅 ${milestone.date}\n${milestone.description}`,
            "tag": "lark_md"
          }
        }
      ]
    }));
  }

  static buildProgressBar(progress) {
    const filled = Math.floor(progress / 10);
    const empty = 10 - filled;
    return '█'.repeat(filled) + '░'.repeat(empty);
  }

  static getStatusText(status) {
    const statusMap = {
      'planning': '📋 规划中',
      'pending': '⏳ 待开始',
      'in_progress': '🚀 进行中',
      'completed': '✅ 已完成',
      'delayed': '⚠️ 已延期',
      'cancelled': '❌ 已取消'
    };
    return statusMap[status] || status;
  }

  static getMilestoneIcon(type) {
    const iconMap = {
      'critical': '🔴',
      'important': '🟡',
      'normal': '🟢'
    };
    return iconMap[type] || '⚪';
  }

  static buildProjectListCard(projects) {
    return {
      "config": {
        "wide_screen_mode": true
      },
      "elements": [
        {
          "tag": "div",
          "text": {
            "content": "📊 **项目列表**",
            "tag": "lark_md"
          }
        },
        {
          "tag": "hr"
        },
        ...projects.map(project => ({
          "tag": "div",
          "fields": [
            {
              "is_short": true,
              "text": {
                "content": `**${project.name}**\nID: ${project.id}`,
                "tag": "lark_md"
              }
            },
            {
              "is_short": true,
              "text": {
                "content": `进度: ${project.calculateProgress()}%\n状态: ${this.getStatusText(project.status)}`,
                "tag": "lark_md"
              }
            }
          ]
        })),
        {
          "tag": "hr"
        },
        {
          "tag": "action",
          "actions": [
            {
              "tag": "button",
              "text": {
                "content": "创建新项目",
                "tag": "plain_text"
              },
              "type": "primary",
              "value": {
                "action": "create_project"
              }
            }
          ]
        }
      ]
    };
  }

  static buildAddPhaseFormCard(projectId) {
    return {
      "config": {
        "wide_screen_mode": true
      },
      "elements": [
        {
          "tag": "div",
          "text": {
            "content": "➕ **添加项目阶段**",
            "tag": "lark_md"
          }
        },
        {
          "tag": "form",
          "name": "add_phase_form",
          "elements": [
            {
              "tag": "input",
              "name": "phase_name",
              "required": true,
              "placeholder": {
                "tag": "plain_text",
                "content": "请输入阶段名称"
              },
              "label": {
                "tag": "plain_text",
                "content": "阶段名称"
              }
            },
            {
              "tag": "input",
              "name": "start_date",
              "required": true,
              "placeholder": {
                "tag": "plain_text",
                "content": "YYYY-MM-DD"
              },
              "label": {
                "tag": "plain_text",
                "content": "开始时间"
              }
            },
            {
              "tag": "input",
              "name": "end_date",
              "required": true,
              "placeholder": {
                "tag": "plain_text",
                "content": "YYYY-MM-DD"
              },
              "label": {
                "tag": "plain_text",
                "content": "结束时间"
              }
            }
          ]
        },
        {
          "tag": "action",
          "actions": [
            {
              "tag": "button",
              "text": {
                "content": "提交",
                "tag": "plain_text"
              },
              "type": "primary",
              "value": {
                "action": "submit_phase",
                "project_id": projectId
              }
            }
          ]
        }
      ]
    };
  }
}

module.exports = GanttCardBuilder;
