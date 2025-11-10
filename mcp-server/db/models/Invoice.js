const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Invoice = sequelize.define('Invoice', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    clientId: { type: DataTypes.INTEGER, allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: { type: DataTypes.STRING, defaultValue: 'USD' },
    status: { type: DataTypes.ENUM('draft', 'sent', 'paid', 'overdue', 'cancelled'), defaultValue: 'draft' },
    dueDate: DataTypes.DATE,
    paidAt: DataTypes.DATE,
    stripeInvoiceId: DataTypes.STRING,
    items: DataTypes.JSON
  });

  Invoice.associate = (models) => {
    Invoice.belongsTo(models.Client, { foreignKey: 'clientId' });
  };

  return Invoice;
};
