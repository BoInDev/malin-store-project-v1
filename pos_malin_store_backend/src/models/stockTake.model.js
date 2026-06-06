import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const StockTake = sequelize.define("tb_stock_take", {
  stock_take_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  take_number:   { type: DataTypes.STRING(50), allowNull: false, unique: true },
  warehouse_id:  { type: DataTypes.INTEGER, allowNull: false },
  branch_id:     { type: DataTypes.INTEGER, allowNull: true },
  take_date:     { type: DataTypes.DATEONLY, allowNull: false },
  status: {
    type: DataTypes.ENUM("open","counting","completed","adjusted","cancelled"),
    defaultValue: "open",
  },
  total_items:      { type: DataTypes.INTEGER, defaultValue: 0 },
  matched_items:    { type: DataTypes.INTEGER, defaultValue: 0 },
  mismatched_items: { type: DataTypes.INTEGER, defaultValue: 0 },
  total_variance:   { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  notes:            { type: DataTypes.TEXT, allowNull: true },
  created_by:       { type: DataTypes.INTEGER, allowNull: false },
  completed_by:     { type: DataTypes.INTEGER, allowNull: true },
  completed_at:     { type: DataTypes.DATE, allowNull: true },
  adjusted_by:      { type: DataTypes.INTEGER, allowNull: true },
  adjusted_at:      { type: DataTypes.DATE, allowNull: true },
  created_at:       { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false });

export default StockTake;
