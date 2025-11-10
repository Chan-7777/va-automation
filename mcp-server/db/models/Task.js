const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Task = sequelize.define('Task', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    clientId: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
    description: DataTypes.TEXT,
    type: { type: DataTypes.ENUM('property_research', 'skip_tracing', 'deal_analysis', 'crm_management', 'document_prep', 'other'), allowNull: false },
    status: { type: DataTypes.ENUM('pending', 'in_progress', 'completed', 'cancelled'), defaultValue: 'pending' },
    assignee: DataTypes.STRING,
    priority: { type: DataTypes.ENUM('low', 'medium', 'high'), defaultValue: 'medium' },
    dueDate: DataTypes.DATE,
    completedAt: DataTypes.DATE,
    result: DataTypes.JSON
  });

  Task.associate = (models) => {
    Task.belongsTo(models.Client, { foreignKey: 'clientId' });
  };

  return Task;
};
