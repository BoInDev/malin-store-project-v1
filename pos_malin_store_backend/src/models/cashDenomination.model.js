import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const CashDenomination = sequelize.define(
  "tb_cash_denomination",
  {
    denomination_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    amount:          { type: DataTypes.INTEGER, allowNull: false },
    label:           { type: DataTypes.STRING(50), allowNull: false },
    sort_order:      { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { timestamps: false }
);

export default CashDenomination;
