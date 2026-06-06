import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const StockTakeDetail = sequelize.define("tb_stock_take_detail", {
  detail_id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  stock_take_id:   { type: DataTypes.INTEGER, allowNull: false },
  item_product_id: { type: DataTypes.INTEGER, allowNull: false },
  system_quantity: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  actual_quantity: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  variance:        { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  unit_cost:       { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
  variance_value:  { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  reason:          { type: DataTypes.TEXT, allowNull: true },
  counted_by:      { type: DataTypes.INTEGER, allowNull: true },
  counted_at:      { type: DataTypes.DATE, allowNull: true },
}, { timestamps: false });

export default StockTakeDetail;
