const express = require('express');
const dotenv = require('dotenv');
const winston = require('winston');
const cron = require('node-cron');

dotenv.config();

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

class VAAgencyServer {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3000;
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  setupRoutes() {
    this.app.get('/', (req, res) => {
      res.json({
        name: 'VA Agency Automation System',
        version: '1.0.0',
        status: 'running',
        endpoints: {
          health: '/health',
          docs: '/docs',
          api: '/api'
        }
      });
    });

    this.app.get('/health', (req, res) => {
      res.json({ status: 'healthy', timestamp: new Date().toISOString() });
    });

    this.app.get('/docs', (req, res) => {
      res.json({
        documentation: 'VA Agency Automation API',
        endpoints: [
          { path: '/api/clients', method: 'GET', description: 'Get all clients' },
          { path: '/api/prospects', method: 'GET', description: 'Get all prospects' },
          { path: '/api/workflows', method: 'GET', description: 'Get workflow status' }
        ]
      });
    });

    this.app.get('/api/clients', (req, res) => {
      res.json({ clients: [], message: 'No clients yet. Start client acquisition!' });
    });

    this.app.get('/api/prospects', (req, res) => {
      res.json({ prospects: [], message: 'Prospect scraping will start automatically' });
    });

    this.app.get('/api/workflows', (req, res) => {
      res.json({
        workflows: [
          { name: 'Client Acquisition', status: 'ready', schedule: 'Every 2 hours' },
          { name: 'Service Delivery', status: 'ready', schedule: 'Daily' },
          { name: 'Team Management', status: 'ready', schedule: 'Daily' },
          { name: 'Financial Tracking', status: 'ready', schedule: 'Daily' }
        ]
      });
    });
  }

  start() {
    this.app.listen(this.port, () => {
      logger.info(`🚀 VA Agency Server running on port ${this.port}`);
      logger.info(`📊 Dashboard: http://localhost:${this.port}`);
      logger.info(`📚 API Docs: http://localhost:${this.port}/docs`);
      logger.info(`💚 Health Check: http://localhost:${this.port}/health`);
      
      this.startAutomation();
    });
  }

  startAutomation() {
    logger.info('🤖 Starting automation workflows...');
    
    cron.schedule('0 */2 * * *', () => {
      logger.info('🔍 Running client acquisition workflow...');
    });

    cron.schedule('0 0 * * *', () => {
      logger.info('📦 Running service delivery workflow...');
    });

    cron.schedule('0 1 * * *', () => {
      logger.info('👥 Running team management workflow...');
    });

    cron.schedule('0 2 * * *', () => {
      logger.info('💰 Running financial tracking workflow...');
    });

    logger.info('✅ All automation workflows scheduled');
  }
}

const server = new VAAgencyServer();
server.start();

module.exports = VAAgencyServer;
