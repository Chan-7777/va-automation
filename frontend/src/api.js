import axios from 'axios';

const API_URL = '/api';

export const api = {
  getStats: () => axios.get(`${API_URL}/dashboard/stats`).then(r => r.data),
  
  getProspects: () => axios.get(`${API_URL}/prospects`).then(r => r.data),
  createProspect: (data) => axios.post(`${API_URL}/prospects`, data).then(r => r.data),
  
  getClients: () => axios.get(`${API_URL}/clients`).then(r => r.data),
  createClient: (data) => axios.post(`${API_URL}/clients`, data).then(r => r.data),
  getClientReport: (id) => axios.get(`${API_URL}/clients/${id}/report`).then(r => r.data),
  
  getTasks: () => axios.get(`${API_URL}/tasks`).then(r => r.data),
  createTask: (data) => axios.post(`${API_URL}/tasks`, data).then(r => r.data),
  executeTask: (id) => axios.post(`${API_URL}/tasks/${id}/execute`).then(r => r.data),
  
  getInvoices: () => axios.get(`${API_URL}/invoices`).then(r => r.data),
  createInvoice: (data) => axios.post(`${API_URL}/invoices`, data).then(r => r.data),
  
  getTeamQuality: () => axios.get(`${API_URL}/team/quality`).then(r => r.data),
  assignTasks: () => axios.get(`${API_URL}/team/assignments`).then(r => r.data),
};
