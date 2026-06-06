import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const QuantityPrice = sequelize.define("tb_quantity_price", {
  qty_price_id:    { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  item_product_id: { type: DataTypes.INTEGER, allowNull: false },
  min_qty:         { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  max_qty:         { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  selling_price:   { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  is_active:       { type: DataTypes.BOOLEAN, defaultValue: true },
  created_by:      { type: DataTypes.INTEGER, allowNull: true },
  created_at:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false });

export default QuantityPrice;
