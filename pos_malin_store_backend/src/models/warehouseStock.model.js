import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const WarehouseStock = sequelize.define("tb_warehouse_stock", {
  stock_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  warehouse_id:    { type: DataTypes.INTEGER, allowNull: false },
  product_id:      { type: DataTypes.INTEGER, allowNull: false },
  total_quantity:  { type: DataTypes.DECIMAL(12, 2), defaultValue: 0.0 },
  expiry_date:     { type: DataTypes.DATEONLY, allowNull: true },
  production_date: { type: DataTypes.DATEONLY, allowNull: true },
  received_date:   { type: DataTypes.DATEONLY, allowNull: true },
  batch_number:    { type: DataTypes.STRING(50), allowNull: true },
  batch_cost:      { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  expiry_status: {
    type: DataTypes.ENUM("ok", "watch", "warning", "urgent", "critical", "last_chance", "expired"),
    defaultValue: "ok",
  },
});

export default WarehouseStock;
