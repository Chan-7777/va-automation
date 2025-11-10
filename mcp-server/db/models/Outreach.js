const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Outreach = sequelize.define('Outreach', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    prospectId: { type: DataTypes.INTEGER, allowNull: false },
    channel: { type: DataTypes.ENUM('email', 'linkedin', 'facebook', 'phone'), allowNull: false },
    message: DataTypes.TEXT,
    status: { type: DataTypes.ENUM('pending', 'sent', 'delivered', 'opened', 'replied', 'bounced'), defaultValue: 'pending' },
    sentAt: DataTypes.DATE,
    openedAt: DataTypes.DATE,
    repliedAt: DataTypes.DATE,
    response: DataTypes.TEXT
  });

  Outreach.associate = (models) => {
    Outreach.belongsTo(models.Prospect, { foreignKey: 'prospectId' });
  };

  return Outreach;
};
