import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const Purchase = sequelize.define(
  "tb_purchase",
  {
    purchase_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    supplier_id: { type: DataTypes.INTEGER, allowNull: true },
    po_number: { type: DataTypes.STRING(50), allowNull: true },
    warehouse_id: { type: DataTypes.INTEGER, allowNull: true },
    branch_id: { type: DataTypes.INTEGER, allowNull: true },

    // Legacy field (kept for backward compat)
    purchase_bill: { type: DataTypes.STRING(50), allowNull: true },
    bill_status_id: { type: DataTypes.INTEGER, allowNull: true },

    // New status
    status: {
      type: DataTypes.STRING(20),
      defaultValue: "draft",
    },

    // Dates
    purchase_date: { type: DataTypes.DATEONLY, allowNull: true },
    order_date: { type: DataTypes.DATEONLY, allowNull: true },
    expected_date: { type: DataTypes.DATEONLY, allowNull: true },
    actual_date: { type: DataTypes.DATEONLY, allowNull: true },

    // Amounts
    sub_total: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    discount_amount: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    discount_percent: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
    vat_percent: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
    vat_amount: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    grand_total: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    purchase_total_price: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    paid_amount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    balance: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },

    // Payment
    payment_status: { type: DataTypes.STRING(10), defaultValue: "unpaid" },
    payment_method: { type: DataTypes.STRING(50), allowNull: true },
    payment_note: { type: DataTypes.TEXT, allowNull: true },

    // Currency
    currency_code: { type: DataTypes.STRING(3), defaultValue: "LAK" },
    exchange_rate: { type: DataTypes.DECIMAL(10, 4), defaultValue: 1 },

    // Notes
    notes: { type: DataTypes.TEXT, allowNull: true },
    terms: { type: DataTypes.TEXT, allowNull: true },
    reference_no: { type: DataTypes.STRING(100), allowNull: true },

    // Audit
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    approved_by: { type: DataTypes.INTEGER, allowNull: true },
    approved_at: { type: DataTypes.DATE, allowNull: true },
    cancelled_by: { type: DataTypes.INTEGER, allowNull: true },
    cancelled_at: { type: DataTypes.DATE, allowNull: true },
    cancelled_reason: { type: DataTypes.TEXT, allowNull: true },
    closed_by: { type: DataTypes.INTEGER, allowNull: true },
    closed_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    timestamps: false,
  }
);

export default Purchase;
