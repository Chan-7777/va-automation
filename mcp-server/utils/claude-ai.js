const Anthropic = require('@anthropic-ai/sdk');

class ClaudeAI {
  constructor() {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }

  async analyzeEmail(from, subject, body) {
    const response = await this.client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 500,
      messages: [{
        role: 'user',
        content: `Analyze this email reply from a prospect. Determine intent: interested/questions/not_interested.
From: ${from}
Subject: ${subject}
Body: ${body}

Respond JSON: {"intent":"interested|questions|not_interested","reason":"brief"}`
      }]
    });
    return JSON.parse(response.content[0].text);
  }

  async generateReply(prospectEmail, prospectMessage, intent) {
    const prompts = {
      interested: `Write friendly email: explain $500-1000/mo VA service, include Stripe payment link {{PAYMENT_LINK}}. Sign as Chand.`,
      questions: `Answer questions about VA service from: ${prospectMessage}. Be helpful, mention property research, skip tracing, deal analysis. Sign as Chand.`,
      not_interested: `Polite follow-up: "No problem! If you change your mind, we're here." Add to 30-day nurture. Sign as Chand.`
    };

    const response = await this.client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompts[intent] }]
    });
    return response.content[0].text;
  }

  async analyzeDeal(propertyData) {
    const response = await this.client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 800,
      messages: [{
        role: 'user',
        content: `Analyze this property deal:
${JSON.stringify(propertyData)}

Provide: ARV estimate, repair costs, profit potential, recommendation. Format as professional report.`
      }]
    });
    return response.content[0].text;
  }

  async needsReview(context) {
    const response = await this.client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 100,
      messages: [{
        role: 'user',
        content: `Does this need human review? ${context}. Respond: YES or NO with reason.`
      }]
    });
    return response.content[0].text.includes('YES');
  }
}

module.exports = ClaudeAI;
