const { sequelize, Prospect, Client, Task, Invoice, Outreach } = require('./index');

async function seed() {
  try {
    console.log('✓ Database ready (no seed data)');
    await sequelize.close();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

seed();
