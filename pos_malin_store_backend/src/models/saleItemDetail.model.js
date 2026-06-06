import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const SaleItemDetail = sequelize.define("tb_sale_item_detail", {
  sale_item_detail_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  sale_item_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  item_product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  quantity: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  unit_price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  unit_cost: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
  },
  discount_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0.0,
  },
  total_price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  quantity_refunded: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
  },
});

export default SaleItemDetail;
