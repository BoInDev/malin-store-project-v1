import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const Promotion = sequelize.define("tb_promotion", {
  promo_id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  promo_name:     { type: DataTypes.STRING(200), allowNull: false },
  promo_code:     { type: DataTypes.STRING(50), allowNull: true, unique: true },
  promo_type:     { type: DataTypes.ENUM("percent", "fixed", "bogo"), defaultValue: "percent" },
  discount_value: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
  min_qty:        { type: DataTypes.INTEGER, defaultValue: 1 },
  min_amount:     { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  max_discount:   { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  buy_qty:        { type: DataTypes.INTEGER, allowNull: true },
  get_qty:        { type: DataTypes.INTEGER, allowNull: true },
  start_date:     { type: DataTypes.DATE, allowNull: false },
  end_date:       { type: DataTypes.DATE, allowNull: false },
  is_active:      { type: DataTypes.BOOLEAN, defaultValue: true },
  apply_to:       { type: DataTypes.ENUM("all", "category", "product"), defaultValue: "all" },
  branch_id:      { type: DataTypes.INTEGER, allowNull: true },
  usage_limit:    { type: DataTypes.INTEGER, allowNull: true },
  usage_count:    { type: DataTypes.INTEGER, defaultValue: 0 },
  promo_source:   { type: DataTypes.ENUM("manual", "expiry_auto"), defaultValue: "manual" },
  expiry_rule_id: { type: DataTypes.INTEGER, allowNull: true },
  priority:       { type: DataTypes.INTEGER, defaultValue: 0 },
  created_by:     { type: DataTypes.INTEGER, allowNull: true },
  created_at:     { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  updated_at:     { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false });

export default Promotion;
