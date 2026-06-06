import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const CustomerGroupPrice = sequelize.define("tb_customer_group_price", {
  price_id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  item_product_id: { type: DataTypes.INTEGER, allowNull: false },
  group_id:        { type: DataTypes.INTEGER, allowNull: false },
  selling_price:   { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  is_active:       { type: DataTypes.BOOLEAN, defaultValue: true },
  created_by:      { type: DataTypes.INTEGER, allowNull: true },
  created_at:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  updated_at:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false });

export default CustomerGroupPrice;
