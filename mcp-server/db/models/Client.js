const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Client = sequelize.define('Client', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    phone: DataTypes.STRING,
    company: DataTypes.STRING,
    plan: { type: DataTypes.ENUM('trial', 'basic', 'premium', 'enterprise'), defaultValue: 'trial' },
    mrr: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    status: { type: DataTypes.ENUM('trial', 'active', 'paused', 'cancelled'), defaultValue: 'trial' },
    onboardedAt: DataTypes.DATE,
    trialEndsAt: DataTypes.DATE,
    preferences: DataTypes.JSON
  });

  Client.associate = (models) => {
    Client.hasMany(models.Task, { foreignKey: 'clientId' });
    Client.hasMany(models.Invoice, { foreignKey: 'clientId' });
  };

  return Client;
};
