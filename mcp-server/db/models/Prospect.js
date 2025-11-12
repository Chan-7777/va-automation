const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Prospect = sequelize.define('Prospect', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, unique: true },
    phone: DataTypes.STRING,
    company: DataTypes.STRING,
    location: DataTypes.STRING,
    source: { type: DataTypes.ENUM('linkedin', 'facebook', 'upwork', 'yellowpages', 'biggerpockets', 'apollo'), allowNull: false },
    status: { type: DataTypes.ENUM('new', 'contacted', 'responded', 'qualified', 'converted', 'rejected'), defaultValue: 'new' },
    notes: DataTypes.TEXT,
    lastContactedAt: DataTypes.DATE,
    outreachCount: { type: DataTypes.INTEGER, defaultValue: 0 },
    title: DataTypes.STRING,
    linkedinUrl: DataTypes.STRING,
    linkedinData: DataTypes.JSON,
    enrichedAt: DataTypes.DATE
  });

  Prospect.associate = (models) => {
    Prospect.hasMany(models.Outreach, { foreignKey: 'prospectId' });
  };

  return Prospect;
};
