const { Task } = require('../db');

class TeamManagement {
  constructor() {
    this.team = [
      { id: 1, name: 'Priya', skills: ['property_research', 'skip_tracing'], available: true },
      { id: 2, name: 'Raj', skills: ['deal_analysis', 'crm_management'], available: true },
      { id: 3, name: 'Neha', skills: ['document_prep', 'property_research'], available: true }
    ];
  }

  async assignTasks() {
    const pendingTasks = await Task.findAll({
      where: { status: 'pending', assignee: null },
      order: [['priority', 'DESC'], ['dueDate', 'ASC']]
    });

    const assignments = [];
    for (const task of pendingTasks) {
      const assignee = this.findBestAssignee(task.type);
      if (assignee) {
        await task.update({ assignee: assignee.name });
        assignments.push({ task: task.title, assignee: assignee.name });
      }
    }

    return assignments;
  }

  findBestAssignee(taskType) {
    return this.team.find(member => 
      member.available && member.skills.includes(taskType)
    ) || this.team[0];
  }

  async monitorQuality() {
    const recentTasks = await Task.findAll({
      where: { status: 'completed' },
      order: [['completedAt', 'DESC']],
      limit: 50
    });

    const byAssignee = {};
    recentTasks.forEach(task => {
      if (!byAssignee[task.assignee]) {
        byAssignee[task.assignee] = { completed: 0, onTime: 0 };
      }
      byAssignee[task.assignee].completed++;
      if (task.completedAt <= task.dueDate) {
        byAssignee[task.assignee].onTime++;
      }
    });

    return Object.entries(byAssignee).map(([name, stats]) => ({
      name,
      completionRate: `${((stats.onTime / stats.completed) * 100).toFixed(1)}%`,
      tasksCompleted: stats.completed
    }));
  }

  async processPayroll() {
    const stats = await this.monitorQuality();
    return stats.map(s => ({
      ...s,
      payment: s.tasksCompleted * 5,
      currency: 'USD'
    }));
  }
}

module.exports = new TeamManagement();
