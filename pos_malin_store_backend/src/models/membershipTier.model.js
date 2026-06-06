import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const MembershipTier = sequelize.define(
  "tb_membership_tier",
  {
    tier_id:         { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    tier_name:       { type: DataTypes.STRING(50), allowNull: false },
    tier_icon:       { type: DataTypes.STRING(10), defaultValue: "🥉" },
    min_spent:       { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    max_spent:       { type: DataTypes.DECIMAL(15, 2), allowNull: true },
    earn_multiplier: { type: DataTypes.DECIMAL(4, 2), defaultValue: 1.00 },
    sort_order:      { type: DataTypes.INTEGER, defaultValue: 1 },
  },
  { timestamps: false }
);

export default MembershipTier;
