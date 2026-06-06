import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const StockAlertConfig = sequelize.define("tb_stock_alert_config", {
  config_id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  warehouse_id:    { type: DataTypes.INTEGER, allowNull: true },
  item_product_id: { type: DataTypes.INTEGER, allowNull: true },
  min_quantity:    { type: DataTypes.DECIMAL(12, 2), defaultValue: 10 },
  reorder_quantity:{ type: DataTypes.DECIMAL(12, 2), defaultValue: 50 },
  is_active:       { type: DataTypes.BOOLEAN, defaultValue: true },
  created_at:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false });

export default StockAlertConfig;
