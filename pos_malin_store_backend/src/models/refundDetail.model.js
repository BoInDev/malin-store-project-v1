import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const RefundDetail = sequelize.define("tb_refund_detail", {
  refund_detail_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  refund_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  sale_item_detail_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  item_product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  item_pack_type_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  quantity_original: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  quantity_refunded: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  unit_price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  discount_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
  },
  refund_amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
  },
  reason_note: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  return_to_stock: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
  },
  warehouse_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  batch_number: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
}, {
  timestamps: false,
  indexes: [
    { fields: ['refund_id'] },
    { fields: ['sale_item_detail_id'] },
    { fields: ['item_product_id'] },
  ],
});

export default RefundDetail;