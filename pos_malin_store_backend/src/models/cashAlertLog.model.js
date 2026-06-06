import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const CashAlertLog = sequelize.define(
  "tb_cash_alert_log",
  {
    alert_id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    float_id:        { type: DataTypes.INTEGER, allowNull: true },
    alert_type:      {
      type: DataTypes.ENUM("low", "high", "topup_pending", "topup_approved", "topup_rejected", "drop"),
      allowNull: false,
    },
    message:         { type: DataTypes.STRING(500), allowNull: true },
    triggered_at:    { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    acknowledged_at: { type: DataTypes.DATE, allowNull: true },
    acknowledged_by: { type: DataTypes.INTEGER, allowNull: true },
  },
  { timestamps: false }
);

export default CashAlertLog;
