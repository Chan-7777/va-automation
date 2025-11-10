const { Prospect, Outreach } = require('../db');
const emailSender = require('../utils/email-sender');
const ClaudeAI = require('../utils/claude-ai');
const { getLinkedInScraper } = require('../utils/linkedin-scraper');
const logger = require('../utils/logger');

class ClientAcquisition {
  constructor() {
    this.claude = new ClaudeAI();
    this.linkedIn = getLinkedInScraper();
    this.emailTemplates = [
      {
        name: 'direct',
        subject: (city) => `Quick question about ${city} deals`,
        body: (name, city) => `Hey ${name},

I saw you're actively investing in ${city}.

I built an AI that finds 20-50 qualified property leads per day.

Want to try it free for 7 days?

- Chand`
      },
      {
        name: 'value-first',
        subject: (city) => `Found 20 off-market properties in ${city}`,
        body: (name, city) => `${name},

Been watching the ${city} market - found some solid distressed properties this week.

I automate lead generation for wholesalers. My AI finds motivated sellers, skip traces contacts, and sends you daily reports.

No VAs. No manual work. Just leads.

Free 7-day trial?

Chand`
      },
      {
        name: 'pain-point',
        subject: () => `Still manually searching for leads?`,
        body: (name) => `Hi ${name},

Most investors spend 10-20 hours/week finding leads.

What if you got 50 qualified leads delivered every morning instead?

That's what my AI does. Automated property research + skip tracing + deal analysis.

Try it free for a week. No credit card.

Interested?

- Chand`
      }
    ];
  }

  async findProspects(source, keywords) {
    const prospects = await this.scrapeSource(source, keywords);
    const saved = [];
    for (const p of prospects) {
      const [prospect, created] = await Prospect.findOrCreate({
        where: { email: p.email },
        defaults: { ...p, source }
      });
      if (created) saved.push(prospect);
    }
    return saved;
  }

  async scrapeSource(source, keywords) {
    const scrapers = {
      linkedin: () => this.scrapeLinkedIn(keywords),
      facebook: () => this.scrapeFacebook(keywords)
    };
    return scrapers[source] ? await scrapers[source]() : [];
  }

  async scrapeLinkedIn(keywords) {
    try {
      logger.info(`Scraping LinkedIn for: ${keywords}`);
      const profiles = await this.linkedIn.searchProspects(keywords, 20);

      // Enrich profiles with guessed emails
      const enrichedProfiles = profiles.map(profile => {
        const possibleEmails = this.linkedIn.guessEmail(profile.name);
        return {
          name: profile.name,
          email: possibleEmails[0], // Use first guess
          possibleEmails: possibleEmails,
          location: 'United States', // Will be enriched later if needed
          linkedinUrl: profile.linkedinUrl,
          source: 'linkedin'
        };
      });

      logger.info(`Found ${enrichedProfiles.length} LinkedIn prospects`);
      return enrichedProfiles;

    } catch (error) {
      logger.error('LinkedIn scraping error:', error);
      return [];
    }
  }

  async scrapeFacebook(keywords) {
    return [];
  }

  async sendOutreach(prospectId, templateName = 'direct') {
    const prospect = await Prospect.findByPk(prospectId);
    if (!prospect) {
      logger.error(`Prospect ${prospectId} not found`);
      return { success: false, error: 'Prospect not found' };
    }

    // Get city from location
    const city = prospect.location?.split(',')[0] || 'your area';

    // Select template
    const template = this.emailTemplates.find(t => t.name === templateName) || this.emailTemplates[0];

    const subject = template.subject(city);
    const message = template.body(prospect.name, city);

    try {
      if (process.env.RESEND_API_KEY) {
        await emailSender.sendEmail(prospect.email, subject, message);
        logger.info(`Sent outreach to ${prospect.email}`);
      } else {
        logger.warn('No email API key configured, skipping send');
      }

      await Outreach.create({
        prospectId,
        channel: 'email',
        subject,
        message,
        status: 'sent',
        sentAt: new Date()
      });

      await prospect.update({
        lastContactedAt: new Date(),
        status: 'contacted'
      });

      return { success: true, prospect: prospect.email };

    } catch (error) {
      logger.error(`Failed to send outreach to ${prospect.email}:`, error);

      await Outreach.create({
        prospectId,
        channel: 'email',
        subject,
        message,
        status: 'failed',
        error: error.message
      });

      return { success: false, error: error.message };
    }
  }

  /**
   * Automated daily outreach - finds and contacts new prospects
   */
  async runDailyOutreach(targetCity, limit = 20) {
    try {
      logger.info(`Starting daily outreach for ${targetCity}`);

      // 1. Find new prospects
      const query = `real estate investor ${targetCity}`;
      const newProspects = await this.findProspects('linkedin', query);
      logger.info(`Found ${newProspects.length} new prospects`);

      // 2. Send outreach to un-contacted prospects
      const prospects = await Prospect.findAll({
        where: {
          status: 'new',
          lastContactedAt: null
        },
        limit: limit
      });

      const results = [];
      const templates = ['direct', 'value-first', 'pain-point'];

      for (let i = 0; i < prospects.length; i++) {
        const prospect = prospects[i];
        const template = templates[i % templates.length]; // Rotate templates

        // Add delay to avoid rate limiting (2 seconds between emails)
        if (i > 0) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }

        const result = await this.sendOutreach(prospect.id, template);
        results.push(result);
      }

      const successful = results.filter(r => r.success).length;
      logger.info(`Sent ${successful}/${prospects.length} outreach emails`);

      return {
        found: newProspects.length,
        sent: successful,
        failed: results.length - successful
      };

    } catch (error) {
      logger.error('Daily outreach error:', error);
      return { error: error.message };
    }
  }

  /**
   * Auto-follow-up with prospects who haven't responded in 3+ days
   */
  async sendFollowUps() {
    try {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

      const prospects = await Prospect.findAll({
        where: {
          status: 'contacted',
          lastContactedAt: { [require('sequelize').Op.lt]: threeDaysAgo }
        },
        limit: 10
      });

      const followUpMessage = (name) => `${name},

Not sure if you saw my email about automated lead generation.

Quick recap: AI finds 20-50 properties/day, skip traces contacts, you close deals.

Worth a 7-day free trial?

- Chand`;

      const results = [];
      for (const prospect of prospects) {
        try {
          await emailSender.sendEmail(
            prospect.email,
            'Following up - automated leads',
            followUpMessage(prospect.name)
          );

          await Outreach.create({
            prospectId: prospect.id,
            channel: 'email',
            subject: 'Following up - automated leads',
            message: followUpMessage(prospect.name),
            status: 'sent',
            sentAt: new Date()
          });

          await prospect.update({ lastContactedAt: new Date() });
          results.push({ success: true });

        } catch (error) {
          logger.error(`Follow-up failed for ${prospect.email}:`, error);
          results.push({ success: false });
        }

        // Delay between sends
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      logger.info(`Sent ${results.filter(r => r.success).length} follow-up emails`);
      return results;

    } catch (error) {
      logger.error('Follow-up error:', error);
      return [];
    }
  }

  async handleInboundEmail(from, subject, body) {
    const prospect = await Prospect.findOne({ where: { email: from }});
    if (!prospect) return;

    const { intent } = await this.claude.analyzeEmail(from, subject, body);
    const reply = await this.claude.generateReply(from, body, intent);

    if (process.env.RESEND_API_KEY) {
      await emailSender.sendEmail(from, `Re: ${subject}`, reply.replace('{{PAYMENT_LINK}}', process.env.PAYPAL_PAYMENT_LINK || '#'));
    }

    await Outreach.create({
      prospectId: prospect.id,
      channel: 'email',
      message: reply,
      aiGenerated: true,
      status: 'sent',
      sentAt: new Date()
    });

    await prospect.update({ status: intent === 'interested' ? 'hot' : 'contacted' });
  }
}

module.exports = new ClientAcquisition();
