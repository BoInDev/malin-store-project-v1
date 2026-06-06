import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PurchaseStatusLog = sequelize.define(
  "tb_purchase_status_log",
  {
    log_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    po_id: { type: DataTypes.INTEGER, allowNull: false },
    old_status: { type: DataTypes.STRING(20), allowNull: true },
    new_status: { type: DataTypes.STRING(20), allowNull: false },
    changed_by: { type: DataTypes.INTEGER, allowNull: true },
    reason: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  }
);

export default PurchaseStatusLog;
