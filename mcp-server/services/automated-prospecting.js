const { getLinkedInScraper } = require('../utils/linkedin-scraper');
const logger = require('../utils/logger');
const Anthropic = require('@anthropic-ai/sdk');

class AutomatedProspecting {
  constructor(db) {
    this.db = db;
    this.scraper = getLinkedInScraper();
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY
    });
  }

  /**
   * Main automation: Find 50+ prospects daily
   * Runs during US business hours (India evening/night)
   */
  async dailyProspecting() {
    try {
      logger.info('🤖 Starting automated daily prospecting...');

      const { Prospect } = this.db.models;

      // Target: Real estate investors/wholesalers in US
      const searchQueries = [
        'real estate investor United States',
        'real estate wholesaler USA',
        'property investor America',
        'real estate entrepreneur US',
        'wholesale real estate investor'
      ];

      let totalProspects = 0;
      const targetPerDay = 50;

      // Search each query until we hit 50+ prospects
      for (const query of searchQueries) {
        if (totalProspects >= targetPerDay) break;

        logger.info(`🔍 Searching: "${query}"`);

        // Scrape LinkedIn profiles
        const profiles = await this.scraper.searchProspects(query, 15);

        // Enrich and save each prospect
        for (const profile of profiles) {
          try {
            // Check if already exists
            const existing = await Prospect.findOne({
              where: { linkedinUrl: profile.linkedinUrl }
            });

            if (existing) {
              logger.info(`⏭️  Skipping duplicate: ${profile.name}`);
              continue;
            }

            // Guess email addresses
            const possibleEmails = this.scraper.guessEmail(profile.name);
            const primaryEmail = possibleEmails[0];

            // Use simple location (skip slow LinkedIn extraction for now)
            const location = profile.location || 'United States';

            // Save to database
            const newProspect = await Prospect.create({
              name: profile.name,
              email: primaryEmail,
              linkedinUrl: profile.linkedinUrl,
              location: location,
              source: 'linkedin',
              status: 'new',
              title: 'Real Estate Investor', // We'll enrich this later with LinkedIn data
              createdAt: new Date()
            });

            logger.info(`✅ Added prospect: ${profile.name} (${primaryEmail})`);
            totalProspects++;

            // Respectful delay to avoid rate limiting
            await this.sleep(3000);

          } catch (error) {
            logger.error(`Error processing ${profile.name}:`, error.message);
          }
        }

        // Delay between queries
        await this.sleep(5000);
      }

      logger.info(`🎯 Daily prospecting complete: ${totalProspects} new prospects added`);

      return {
        success: true,
        prospectsFound: totalProspects,
        date: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Automated prospecting failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Generate AI-personalized outreach email
   * Uses Claude to write unique emails based on prospect data
   */
  async generatePersonalizedEmail(prospect) {
    try {
      const prompt = `You are Chand, owner of a VA agency that helps US real estate investors scale their business.

Your prospect:
- Name: ${prospect.name}
- Location: ${prospect.location}
- Title: ${prospect.title || 'Real Estate Investor'}
- LinkedIn: ${prospect.linkedinUrl}

Write a short (4-5 sentences) personalized outreach email that:
1. References their location specifically
2. Addresses a common pain point for real estate investors (finding reliable help)
3. Offers pre-vetted virtual assistants as a solution
4. Includes ONE specific question to start a conversation
5. Mentions the India timezone advantage (work gets done while they sleep)

Keep it casual, helpful, and NOT salesy. Focus on solving their problem.

IMPORTANT:
- Do NOT use placeholders like [Name] or [Location]
- Use their actual name: ${prospect.name.split(' ')[0]}
- Use their actual location: ${prospect.location}
- Subject line should be a question or curiosity hook
- End with just your name (Chand), no signature block

Format:
Subject: [subject line]

[email body]`;

      const message = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: prompt
        }]
      });

      const response = message.content[0].text;

      // Parse subject and body
      const lines = response.split('\n').filter(l => l.trim());
      const subjectLine = lines.find(l => l.startsWith('Subject:'));
      const subject = subjectLine ? subjectLine.replace('Subject:', '').trim() :
                      `Quick question about growing in ${prospect.location}`;

      const bodyStart = response.indexOf('\n\n') > 0 ? response.indexOf('\n\n') + 2 : response.indexOf('\n') + 1;
      const body = response.substring(bodyStart).trim();

      logger.info(`✍️  Generated personalized email for ${prospect.name}`);

      return {
        subject,
        body,
        prospect: prospect.name
      };

    } catch (error) {
      logger.error('AI email generation failed:', error.message);

      // Fallback to template
      return {
        subject: `Quick question about growing your portfolio in ${prospect.location}`,
        body: `Hi ${prospect.name.split(' ')[0]},

I help real estate investors in ${prospect.location} scale their portfolios without the headache of hiring full-time staff.

Most investors I work with struggle with the same thing: finding reliable people to handle lead generation, transaction coordination, and follow-ups.

I connect investors with pre-vetted virtual assistants based in India. The timezone advantage means work gets done while you sleep.

What's your biggest bottleneck right now when it comes to scaling?

Chand`
      };
    }
  }

  /**
   * Send automated outreach to new prospects
   * Called by cron job during US business hours
   */
  async sendDailyOutreach(maxEmails = 20) {
    try {
      logger.info('📧 Starting automated outreach...');

      const { Prospect } = this.db.models;
      const emailSender = require('../utils/email-sender');

      // Get prospects that are new and haven't been contacted
      const prospects = await Prospect.findAll({
        where: { status: 'new' },
        order: [['createdAt', 'DESC']],
        limit: maxEmails
      });

      if (prospects.length === 0) {
        logger.info('No new prospects to contact');
        return { sent: 0, found: 0 };
      }

      let sent = 0;
      for (const prospect of prospects) {
        try {
          // Generate AI-personalized email
          const email = await this.generatePersonalizedEmail(prospect);

          // Send the email
          const result = await emailSender.sendEmail(
            prospect.email,
            email.subject,
            email.body
          );

          if (result.success) {
            // Update prospect status
            await prospect.update({
              status: 'contacted',
              lastContactedAt: new Date(),
              outreachCount: (prospect.outreachCount || 0) + 1
            });

            logger.info(`✅ Sent to: ${prospect.name} (${prospect.email})`);
            sent++;

            // Delay between emails to avoid spam filters
            await this.sleep(10000); // 10 seconds between emails
          } else {
            logger.error(`Failed to send to ${prospect.email}:`, result.error);
          }

        } catch (error) {
          logger.error(`Error sending to ${prospect.name}:`, error.message);
        }
      }

      logger.info(`📊 Outreach complete: ${sent}/${prospects.length} emails sent`);

      return {
        found: prospects.length,
        sent: sent,
        date: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Automated outreach failed:', error);
      return { error: error.message };
    }
  }

  /**
   * Helper: Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = AutomatedProspecting;
