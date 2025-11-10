const { Client, Invoice, Task } = require('../db');

class ClientManagement {
  async onboardClient(prospectData) {
    return await Client.create({
      ...prospectData,
      status: 'trial',
      onboardedAt: new Date(),
      trialEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });
  }

  async generateDailyReport(clientId) {
    const client = await Client.findByPk(clientId);
    const tasks = await Task.findAll({
      where: { clientId },
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    return {
      client: client.name,
      date: new Date().toISOString().split('T')[0],
      tasksCompleted: tasks.filter(t => t.status === 'completed').length,
      tasksPending: tasks.filter(t => t.status === 'pending').length,
      summary: 'Daily report generated'
    };
  }

  async createInvoice(clientId, amount, items) {
    return await Invoice.create({
      clientId,
      amount,
      items,
      status: 'draft',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    });
  }

  async processPayment(invoiceId, stripeInvoiceId) {
    const invoice = await Invoice.findByPk(invoiceId);
    if (!invoice) throw new Error('Invoice not found');

    await invoice.update({
      status: 'paid',
      paidAt: new Date(),
      stripeInvoiceId
    });

    return invoice;
  }

  async checkSatisfaction(clientId) {
    const tasks = await Task.findAll({
      where: { clientId },
      order: [['completedAt', 'DESC']],
      limit: 30
    });

    const completed = tasks.filter(t => t.status === 'completed').length;
    const total = tasks.length;
    const completionRate = total > 0 ? (completed / total * 100).toFixed(1) : 0;

    return {
      clientId,
      completionRate: `${completionRate}%`,
      totalTasks: total,
      sentiment: completionRate > 80 ? 'positive' : completionRate > 60 ? 'neutral' : 'needs_attention'
    };
  }
}

module.exports = new ClientManagement();
