const LinkedInProfileScraper = require('linkedin-profile-scraper');
const logger = require('./logger');

class LinkedInEnricher {
  constructor() {
    this.sessionCookieValue = process.env.LINKEDIN_SESSION_COOKIE;

    if (!this.sessionCookieValue) {
      logger.warn('LinkedIn session cookie not configured. Profile enrichment disabled.');
    }
  }

  /**
   * Enrich a prospect with detailed LinkedIn profile data
   * @param {string} linkedinUrl - LinkedIn profile URL
   * @returns {Promise<Object>} Enriched profile data
   */
  async enrichProfile(linkedinUrl) {
    if (!this.sessionCookieValue) {
      throw new Error('LinkedIn session cookie not configured');
    }

    if (!linkedinUrl || !linkedinUrl.includes('linkedin.com')) {
      throw new Error('Invalid LinkedIn URL');
    }

    try {
      logger.info(`Enriching LinkedIn profile: ${linkedinUrl}`);

      const scraper = new LinkedInProfileScraper({
        sessionCookieValue: this.sessionCookieValue,
        keepAlive: false
      });

      const profile = await scraper.run(linkedinUrl);

      logger.info(`Successfully enriched profile: ${profile.fullName || 'Unknown'}`);

      return this.formatProfileData(profile);
    } catch (error) {
      logger.error('LinkedIn enrichment error:', error.message);
      throw new Error(`Failed to enrich LinkedIn profile: ${error.message}`);
    }
  }

  /**
   * Format scraped LinkedIn data into a clean structure
   * @param {Object} rawProfile - Raw profile data from scraper
   * @returns {Object} Formatted profile data
   */
  formatProfileData(rawProfile) {
    return {
      // Basic Info
      fullName: rawProfile.fullName || null,
      title: rawProfile.title || null,
      location: rawProfile.location || null,
      photoUrl: rawProfile.photoUrl || null,
      description: rawProfile.description || null,
      url: rawProfile.url || null,

      // Work Experience
      experiences: (rawProfile.experiences || []).map(exp => ({
        title: exp.title,
        company: exp.company,
        location: exp.location,
        description: exp.description,
        startDate: exp.dateRange?.start || null,
        endDate: exp.dateRange?.end || null,
        duration: this.calculateDuration(exp.dateRange)
      })),

      // Education
      education: (rawProfile.educations || []).map(edu => ({
        school: edu.schoolName,
        degree: edu.degreeName,
        fieldOfStudy: edu.fieldOfStudy,
        startDate: edu.dateRange?.start || null,
        endDate: edu.dateRange?.end || null
      })),

      // Skills
      skills: (rawProfile.skills || []).map(skill => ({
        name: skill.name,
        endorsements: skill.endorsements || 0
      })),

      // Volunteer Work
      volunteer: (rawProfile.volunteer || []).map(vol => ({
        title: vol.title,
        organization: vol.organization,
        description: vol.description,
        startDate: vol.dateRange?.start || null,
        endDate: vol.dateRange?.end || null
      })),

      // Metadata
      enrichedAt: new Date().toISOString(),
      totalExperience: this.calculateTotalExperience(rawProfile.experiences || [])
    };
  }

  /**
   * Calculate duration between two dates
   * @param {Object} dateRange - Start and end dates
   * @returns {string} Duration string (e.g., "2 years 3 months")
   */
  calculateDuration(dateRange) {
    if (!dateRange || !dateRange.start) return null;

    const start = new Date(dateRange.start);
    const end = dateRange.end ? new Date(dateRange.end) : new Date();

    const months = (end.getFullYear() - start.getFullYear()) * 12 +
                   (end.getMonth() - start.getMonth());

    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;

    if (years === 0) return `${months} month${months === 1 ? '' : 's'}`;
    if (remainingMonths === 0) return `${years} year${years === 1 ? '' : 's'}`;
    return `${years} year${years === 1 ? '' : 's'} ${remainingMonths} month${remainingMonths === 1 ? '' : 's'}`;
  }

  /**
   * Calculate total years of professional experience
   * @param {Array} experiences - Array of work experiences
   * @returns {number} Total years of experience
   */
  calculateTotalExperience(experiences) {
    if (!experiences || experiences.length === 0) return 0;

    const totalMonths = experiences.reduce((total, exp) => {
      if (!exp.dateRange || !exp.dateRange.start) return total;

      const start = new Date(exp.dateRange.start);
      const end = exp.dateRange.end ? new Date(exp.dateRange.end) : new Date();

      const months = (end.getFullYear() - start.getFullYear()) * 12 +
                     (end.getMonth() - start.getMonth());

      return total + months;
    }, 0);

    return Math.round(totalMonths / 12 * 10) / 10; // Round to 1 decimal
  }

  /**
   * Extract LinkedIn profile URL from various formats
   * @param {string} url - URL or text containing LinkedIn profile
   * @returns {string|null} Cleaned LinkedIn profile URL
   */
  extractLinkedInUrl(url) {
    if (!url) return null;

    // If it's already a full URL
    if (url.startsWith('http')) {
      return url.split('?')[0]; // Remove query params
    }

    // If it's just a username
    if (!url.includes('/')) {
      return `https://www.linkedin.com/in/${url}`;
    }

    // If it's a partial path
    if (url.startsWith('/in/')) {
      return `https://www.linkedin.com${url}`;
    }

    return null;
  }

  /**
   * Check if LinkedIn enrichment is available
   * @returns {boolean}
   */
  isAvailable() {
    return !!this.sessionCookieValue;
  }
}

module.exports = new LinkedInEnricher();
