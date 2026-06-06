import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const ExpiryDiscountRule = sequelize.define("tb_expiry_discount_rule", {
  rule_id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  rule_name:      { type: DataTypes.STRING(100), allowNull: false },
  days_before:    { type: DataTypes.INTEGER, allowNull: false },
  discount_type:  { type: DataTypes.ENUM("percent", "fixed"), defaultValue: "percent" },
  discount_value: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  auto_apply:     { type: DataTypes.BOOLEAN, defaultValue: true },
  notify_admin:   { type: DataTypes.BOOLEAN, defaultValue: true },
  status_label:   { type: DataTypes.STRING(50), allowNull: true },
  status_color:   { type: DataTypes.STRING(20), allowNull: true },
  is_active:      { type: DataTypes.BOOLEAN, defaultValue: true },
  sort_order:     { type: DataTypes.INTEGER, defaultValue: 0 },
}, { timestamps: false });

export default ExpiryDiscountRule;
