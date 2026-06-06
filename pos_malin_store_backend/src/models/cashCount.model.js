import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const CashCount = sequelize.define(
  "tb_cash_count",
  {
    count_id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    float_id:        { type: DataTypes.INTEGER, allowNull: false },
    denomination_id: { type: DataTypes.INTEGER, allowNull: false },
    quantity:        { type: DataTypes.INTEGER, defaultValue: 0 },
    subtotal:        { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    count_type:      { type: DataTypes.ENUM("open", "close"), allowNull: false },
    created_at:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { timestamps: false }
);

export default CashCount;
