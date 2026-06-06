import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const CustomerGroup = sequelize.define("tb_customer_group", {
  group_id:         { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  group_name:       { type: DataTypes.STRING(100), allowNull: false },
  group_code:       { type: DataTypes.STRING(20), allowNull: false, unique: true },
  group_color:      { type: DataTypes.STRING(20), defaultValue: "#3C50E0" },
  min_order_amount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  min_points:       { type: DataTypes.INTEGER, defaultValue: 0 },
  discount_percent: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
  description:      { type: DataTypes.TEXT, allowNull: true },
  is_active:        { type: DataTypes.BOOLEAN, defaultValue: true },
  created_at:       { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false });

export default CustomerGroup;
