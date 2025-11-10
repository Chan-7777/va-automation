const { sequelize } = require('./index');

async function migrate() {
  try {
    await sequelize.sync({ force: false });
    console.log('✓ Database migrated successfully');
    process.exit(0);
  } catch (error) {
    console.error('✗ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
