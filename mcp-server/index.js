const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const multer = require('multer');
require('dotenv').config();

const { sequelize, Prospect, Client, Task, Invoice, Outreach, ReviewQueue } = require('./db');
const clientAcquisition = require('./tools/client-acquisition');
const serviceDelivery = require('./tools/service-delivery');
const clientManagement = require('./tools/client-management');
const csvParser = require('./utils/csv-parser');
const linkedinEnricher = require('./utils/linkedin-profile-enricher');

const app = express();
const PORT = process.env.PORT || 3000;

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

app.use(cors());
app.use(express.json());

app.post('/api/webhook/email', async (req, res) => {
  try {
    const { from, subject, text } = req.body;
    await clientAcquisition.handleInboundEmail(from, subject, text);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/status', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), aiEnabled: !!process.env.ANTHROPIC_API_KEY });
});

app.get('/api/prospects', async (req, res) => {
  try {
    const prospects = await Prospect.findAll({ order: [['createdAt', 'DESC']] });
    res.json(prospects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/prospects', async (req, res) => {
  try {
    const prospect = await Prospect.create(req.body);
    res.json(prospect);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/prospects/find', async (req, res) => {
  try {
    const { source, keywords } = req.body;
    const prospects = await clientAcquisition.findProspects(source, keywords);
    res.json(prospects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/outreach', async (req, res) => {
  try {
    const { prospectId, channel, message } = req.body;
    const outreach = await clientAcquisition.sendOutreach(prospectId, channel, message);
    res.json(outreach);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// NEW: Automated outreach endpoints
app.post('/api/automation/daily-outreach', async (req, res) => {
  try {
    const { targetCity, limit } = req.body;
    const city = targetCity || process.env.TARGET_MARKET || 'Chicago';
    const maxEmails = limit || 20;

    const result = await clientAcquisition.runDailyOutreach(city, maxEmails);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/automation/follow-ups', async (req, res) => {
  try {
    const result = await clientAcquisition.sendFollowUps();
    res.json({ sent: result.length, results: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/automation/stats', async (req, res) => {
  try {
    const { Op } = require('sequelize');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const stats = {
      totalProspects: await Prospect.count(),
      newToday: await Prospect.count({ where: { createdAt: { [Op.gte]: today } } }),
      contacted: await Prospect.count({ where: { status: 'contacted' } }),
      hot: await Prospect.count({ where: { status: 'hot' } }),
      emailsSentToday: await Outreach.count({
        where: {
          sentAt: { [Op.gte]: today },
          status: 'sent'
        }
      })
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CSV Import endpoint
app.post('/api/prospects/import-csv', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const csvData = req.file.buffer.toString('utf-8');
    const result = await csvParser.importApolloCSV(csvData);

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    // Import prospects to database
    const imported = [];
    const skipped = [];

    for (const prospectData of result.prospects) {
      try {
        const [prospect, created] = await Prospect.findOrCreate({
          where: { email: prospectData.email },
          defaults: prospectData
        });

        if (created) {
          imported.push(prospect);
        } else {
          skipped.push({ email: prospectData.email, reason: 'Already exists' });
        }
      } catch (error) {
        skipped.push({ email: prospectData.email, reason: error.message });
      }
    }

    res.json({
      success: true,
      total: result.total,
      imported: imported.length,
      skipped: skipped.length,
      details: {
        imported: imported.map(p => ({ id: p.id, name: p.name, email: p.email })),
        skipped: skipped
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// LinkedIn Profile Enrichment endpoint
app.post('/api/prospects/:id/enrich', async (req, res) => {
  try {
    const prospect = await Prospect.findByPk(req.params.id);

    if (!prospect) {
      return res.status(404).json({ error: 'Prospect not found' });
    }

    if (!prospect.linkedinUrl) {
      return res.status(400).json({ error: 'Prospect has no LinkedIn URL' });
    }

    if (!linkedinEnricher.isAvailable()) {
      return res.status(503).json({ error: 'LinkedIn enrichment not configured. Add LINKEDIN_SESSION_COOKIE to environment variables.' });
    }

    // Enrich profile
    const enrichedData = await linkedinEnricher.enrichProfile(prospect.linkedinUrl);

    // Update prospect with enriched data
    await prospect.update({
      linkedinData: enrichedData,
      enrichedAt: new Date()
    });

    res.json({
      success: true,
      prospect: {
        id: prospect.id,
        name: prospect.name,
        email: prospect.email,
        linkedinData: enrichedData
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk enrich prospects with LinkedIn URLs
app.post('/api/prospects/enrich-bulk', async (req, res) => {
  try {
    if (!linkedinEnricher.isAvailable()) {
      return res.status(503).json({ error: 'LinkedIn enrichment not configured' });
    }

    const { prospectIds } = req.body;

    if (!prospectIds || !Array.isArray(prospectIds)) {
      return res.status(400).json({ error: 'prospectIds array required' });
    }

    const prospects = await Prospect.findAll({
      where: {
        id: prospectIds,
        linkedinUrl: { [require('sequelize').Op.ne]: null }
      }
    });

    const results = {
      total: prospects.length,
      enriched: 0,
      failed: 0,
      errors: []
    };

    for (const prospect of prospects) {
      try {
        const enrichedData = await linkedinEnricher.enrichProfile(prospect.linkedinUrl);
        await prospect.update({
          linkedinData: enrichedData,
          enrichedAt: new Date()
        });
        results.enriched++;

        // Wait 5 seconds between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 5000));
      } catch (error) {
        results.failed++;
        results.errors.push({
          prospectId: prospect.id,
          error: error.message
        });
      }
    }

    res.json(results);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/clients', async (req, res) => {
  try {
    const clients = await Client.findAll({ order: [['createdAt', 'DESC']] });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/clients/:id', async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id);
    if (!client) return res.status(404).json({ error: 'Client not found' });
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/clients', async (req, res) => {
  try {
    const client = await clientManagement.onboardClient(req.body);
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/clients/:id/report', async (req, res) => {
  try {
    const report = await clientManagement.generateDailyReport(req.params.id);
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await Task.findAll({ 
      order: [['dueDate', 'ASC'], ['priority', 'DESC']],
      include: [{ model: Client }]
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/tasks', async (req, res) => {
  try {
    const { clientId, ...taskData } = req.body;
    const task = await serviceDelivery.createTask(clientId, taskData);
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/tasks/:id/execute', async (req, res) => {
  try {
    const task = await serviceDelivery.executeTask(req.params.id);
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/invoices', async (req, res) => {
  try {
    const invoices = await Invoice.findAll({ 
      order: [['createdAt', 'DESC']],
      include: [{ model: Client }]
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/invoices', async (req, res) => {
  try {
    const { clientId, amount, items } = req.body;
    const invoice = await clientManagement.createInvoice(clientId, amount, items);
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/team/assignments', async (req, res) => {
  try {
    const assignments = await teamManagement.assignTasks();
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/team/quality', async (req, res) => {
  try {
    const quality = await teamManagement.monitorQuality();
    res.json(quality);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const [prospects, clients, tasks, invoices] = await Promise.all([
      Prospect.count(),
      Client.count({ where: { status: 'active' } }),
      Task.count({ where: { status: 'completed' } }),
      Invoice.sum('amount', { where: { status: 'paid' } })
    ]);

    res.json({
      totalProspects: prospects,
      activeClients: clients,
      completedTasks: tasks,
      totalRevenue: invoices || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

async function startAutomation() {
  console.log('Starting automation processes...');

  // Daily outreach - 9 AM every day (finds 20 new prospects and sends emails)
  cron.schedule('0 9 * * *', async () => {
    console.log('Running daily outreach campaign');
    try {
      const targetCity = process.env.TARGET_MARKET || 'Chicago';
      const result = await clientAcquisition.runDailyOutreach(targetCity, 20);
      console.log(`✓ Outreach complete: Found ${result.found} prospects, sent ${result.sent} emails`);
    } catch (error) {
      console.error('Daily outreach error:', error);
    }
  });

  // Follow-ups - 2 PM every day (follow up with prospects from 3+ days ago)
  cron.schedule('0 14 * * *', async () => {
    console.log('Running automated follow-ups');
    try {
      const results = await clientAcquisition.sendFollowUps();
      console.log(`✓ Follow-ups sent: ${results.filter(r => r.success).length}`);
    } catch (error) {
      console.error('Follow-up error:', error);
    }
  });

  // Service delivery - 6 AM every day (for existing clients)
  cron.schedule('0 6 * * *', async () => {
    console.log('Running daily service delivery');
    try {
      await teamManagement.assignTasks();
    } catch (error) {
      console.error('Service delivery error:', error);
    }
  });

  console.log('✓ Automation scheduled:');
  console.log('  - Daily outreach: 9 AM');
  console.log('  - Follow-ups: 2 PM');
  console.log('  - Service delivery: 6 AM');
}

async function init() {
  try {
    await sequelize.authenticate();
    console.log('✓ Database connected');
    
    await sequelize.sync();
    console.log('✓ Models synchronized');

    app.listen(PORT, () => {
      console.log(`✓ Server running on http://localhost:${PORT}`);
    });

    await startAutomation();
  } catch (error) {
    console.error('✗ Initialization failed:', error);
    process.exit(1);
  }
}

init();
