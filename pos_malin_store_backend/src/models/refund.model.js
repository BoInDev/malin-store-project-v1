import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const Refund = sequelize.define("tb_refund", {
  refund_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  refund_number: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
  },
  sale_item_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  sale_bill_number: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  refund_type: {
    type: DataTypes.ENUM('full', 'partial'),
    allowNull: false,
  },
  reason: {
    type: DataTypes.ENUM('defective', 'wrong_item', 'customer_request', 'other'),
    allowNull: false,
  },
  reason_note: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  total_refund: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
  },
  refund_method: {
    type: DataTypes.ENUM('cash', 'transfer', 'store_credit'),
    defaultValue: 'cash',
  },
  refund_reference: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  return_to_stock: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
  },
  points_deducted: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  float_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'completed', 'cancelled'),
    defaultValue: 'completed',
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  approved_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  approved_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  cancelled_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  cancelled_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  cancelled_reason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    { fields: ['sale_item_id'] },
    { fields: ['status'] },
    { fields: ['created_at'] },
    { fields: ['refund_number'] },
    { fields: ['created_by'] },
  ],
});

export default Refund;