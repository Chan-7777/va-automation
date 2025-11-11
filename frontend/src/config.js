// API Configuration
// Reads from environment variable or defaults to localhost for development

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const API_ENDPOINTS = {
  // Automation
  automationStats: `${API_URL}/api/automation/stats`,
  dailyOutreach: `${API_URL}/api/automation/daily-outreach`,
  followUps: `${API_URL}/api/automation/follow-ups`,

  // Prospects
  prospectsImportCSV: `${API_URL}/api/prospects/import-csv`,
  prospects: `${API_URL}/api/prospects`,
  prospectEnrich: (id) => `${API_URL}/api/prospects/${id}/enrich`,

  // Status
  status: `${API_URL}/api/status`,
};
