import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PointsTransaction = sequelize.define(
  "tb_points_transaction",
  {
    txn_id:         { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    customer_id:    { type: DataTypes.INTEGER, allowNull: false },
    txn_type:       { type: DataTypes.ENUM("earn", "redeem", "expire", "adjust"), defaultValue: "earn" },
    points:         { type: DataTypes.INTEGER, allowNull: false },
    balance_after:  { type: DataTypes.INTEGER, defaultValue: 0 },
    reference_type: { type: DataTypes.STRING(50), allowNull: true },
    reference_id:   { type: DataTypes.INTEGER, allowNull: true },
    note:           { type: DataTypes.TEXT, allowNull: true },
    created_at:     { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    created_by:     { type: DataTypes.INTEGER, allowNull: true },
  },
  { timestamps: false }
);

export default PointsTransaction;
