import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const CashDrop = sequelize.define(
  "tb_cash_drop",
  {
    drop_id:      { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    float_id:     { type: DataTypes.INTEGER, allowNull: false },
    performed_by: { type: DataTypes.INTEGER, allowNull: false },
    amount:       { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    reason:       { type: DataTypes.STRING(255), allowNull: true },
    created_at:   { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { timestamps: false }
);

export default CashDrop;
