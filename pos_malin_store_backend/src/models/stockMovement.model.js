import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const StockMovement = sequelize.define("tb_stock_movements", {
  movement_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  branch_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  movement_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  reference_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  quantity_change: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  balance_after: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  movement_number:   { type: DataTypes.STRING(50), allowNull: true },
  from_warehouse_id: { type: DataTypes.INTEGER, allowNull: true },
  to_warehouse_id:   { type: DataTypes.INTEGER, allowNull: true },
  movement_type:     { type: DataTypes.STRING(50), allowNull: true },
  reference_type:    { type: DataTypes.STRING(50), allowNull: true },
  reference_number:  { type: DataTypes.STRING(50), allowNull: true },
  unit_cost:         { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
  total_value:       { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  balance_before:    { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
  notes:             { type: DataTypes.TEXT, allowNull: true },
  performed_by:      { type: DataTypes.INTEGER, allowNull: true },
}, { timestamps: false });

export default StockMovement;
