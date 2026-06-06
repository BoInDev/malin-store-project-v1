import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const TopupRequest = sequelize.define(
  "tb_topup_request",
  {
    topup_id:         { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    float_id:         { type: DataTypes.INTEGER, allowNull: false },
    requested_by:     { type: DataTypes.INTEGER, allowNull: false },
    requested_amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    reason:           { type: DataTypes.STRING(255), allowNull: true },
    status:           { type: DataTypes.ENUM("pending", "approved", "rejected"), defaultValue: "pending" },
    approved_by:      { type: DataTypes.INTEGER, allowNull: true },
    approved_amount:  { type: DataTypes.DECIMAL(15, 2), allowNull: true },
    note:             { type: DataTypes.STRING(500), allowNull: true },
    created_at:       { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at:       { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { timestamps: false }
);

export default TopupRequest;
