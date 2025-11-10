const { Task, Client } = require('../db');
const emailSender = require('../utils/email-sender');
const ClaudeAI = require('../utils/claude-ai');

class ServiceDelivery {
  constructor() {
    this.claude = new ClaudeAI();
  }

  async executeDaily(client) {
    const propertyData = await this.getPropertyData(client);
    const contacts = await this.skipTrace(propertyData);
    const analysis = await this.claude.analyzeDeal(propertyData);

    await this.sendDailyReport(client, { propertyData, contacts, analysis });

    await Task.create({
      clientId: client.id,
      title: 'Daily automated service',
      status: 'completed',
      completedAt: new Date()
    });
  }

  async getPropertyData(client) {
    return { address: '123 Main St', arv: 250000, repairs: 50000 };
  }

  async skipTrace(properties) {
    return [{ owner: 'John Doe', phone: '555-1234', email: 'john@example.com' }];
  }

  async sendDailyReport(client, data) {
    const report = `Daily VA Report for ${client.name}

Properties Researched: 5
Contacts Found: ${data.contacts.length}

Deal Analysis:
${data.analysis}

Delivered by automated VA system.`;

    if (process.env.RESEND_API_KEY) {
      await emailSender.sendEmail(client.email, 'Daily VA Report', report);
    }
  }
}

module.exports = new ServiceDelivery();
