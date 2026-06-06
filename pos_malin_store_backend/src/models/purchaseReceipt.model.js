import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PurchaseReceipt = sequelize.define(
  "tb_purchase_receipt",
  {
    receipt_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    po_id: { type: DataTypes.INTEGER, allowNull: false },
    grn_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    received_date: { type: DataTypes.DATEONLY, allowNull: false },
    received_by: { type: DataTypes.INTEGER, allowNull: false },
    warehouse_id: { type: DataTypes.INTEGER, allowNull: false },
    total_items: { type: DataTypes.INTEGER, defaultValue: 0 },
    notes: { type: DataTypes.TEXT, allowNull: true },
    is_partial: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  }
);

export default PurchaseReceipt;
