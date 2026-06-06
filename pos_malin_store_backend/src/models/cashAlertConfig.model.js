import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const CashAlertConfig = sequelize.define(
  "tb_cash_alert_config",
  {
    config_id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    branch_id:        { type: DataTypes.INTEGER, defaultValue: 1 },
    min_amount:       { type: DataTypes.DECIMAL(15, 2), defaultValue: 100000 },
    max_amount:       { type: DataTypes.DECIMAL(15, 2), defaultValue: 5000000 },
    topup_threshold:  { type: DataTypes.DECIMAL(15, 2), defaultValue: 200000 },
    notify_telegram:  { type: DataTypes.TINYINT, defaultValue: 1 },
    notify_socket:    { type: DataTypes.TINYINT, defaultValue: 1 },
    updated_at:       { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_by:       { type: DataTypes.INTEGER, allowNull: true },
  },
  { timestamps: false }
);

export default CashAlertConfig;
