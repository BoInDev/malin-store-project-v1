import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const SaleItem = sequelize.define("tb_sale_item", {
  sale_item_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  stock_bill_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  sale_bill_number: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
  },
  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  total_bill: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0.0,
  },
  vat_id: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0.0,
  },
  bill_discount_price: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0.0,
  },
  netsale_values: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0.0,
  },
  grand_total_price: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0.0,
  },
  cash_receive: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0.0,
  },
  credit_card: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0.0,
  },
  currency_code_id: {
    type: DataTypes.STRING(3),
    defaultValue: "LAK",
  },
  exchange_rate_id: {
    type: DataTypes.DECIMAL(10, 4),
    defaultValue: 1.0,
  },
  billing_price: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0.0,
  },
  payment_status_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  payment_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status_bill_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  add_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  add_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  payment_date: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  payment_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  payment_description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  payment_slip: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  float_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  bank_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  transfer_amount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
  },
  transfer_reference: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  cancel_reason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  refund_status: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  cancel_previous_status: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  refund_bank_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  refund_account_number: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  refund_account_name: {
    type: DataTypes.STRING(150),
    allowNull: true,
  },
  total_refunded: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
  },
});

export default SaleItem;
