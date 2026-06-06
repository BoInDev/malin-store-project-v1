import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const CashTransaction = sequelize.define(
  "tb_cash_transaction",
  {
    txn_id:         { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    float_id:       { type: DataTypes.INTEGER, allowNull: false },
    txn_type:       { type: DataTypes.ENUM("in", "out"), allowNull: false },
    amount:         { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    reason:         { type: DataTypes.STRING(255), allowNull: true },
    reference_type: { type: DataTypes.STRING(50), allowNull: true },
    reference_id:   { type: DataTypes.INTEGER, allowNull: true },
    performed_by:   { type: DataTypes.INTEGER, allowNull: false },
    created_at:     { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { timestamps: false }
);

export default CashTransaction;
