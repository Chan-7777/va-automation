const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('ReviewQueue', {
    type: { type: DataTypes.ENUM('email', 'deal', 'payment'), allowNull: false },
    prospectId: DataTypes.INTEGER,
    clientId: DataTypes.INTEGER,
    data: DataTypes.JSON,
    aiReason: DataTypes.TEXT,
    status: { type: DataTypes.ENUM('pending', 'reviewed', 'approved', 'rejected'), defaultValue: 'pending' },
    reviewedAt: DataTypes.DATE
  });
};
