const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL || 'sqlite:./data/database.sqlite', {
  logging: false
});

const models = {
  Prospect: require('./models/Prospect')(sequelize),
  Client: require('./models/Client')(sequelize),
  Task: require('./models/Task')(sequelize),
  Invoice: require('./models/Invoice')(sequelize),
  Outreach: require('./models/Outreach')(sequelize),
  ReviewQueue: require('./models/ReviewQueue')(sequelize)
};

Object.keys(models).forEach(modelName => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

module.exports = { sequelize, ...models };
