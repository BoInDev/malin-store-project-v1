import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const ItemProduct = sequelize.define("tb_item_product", {
  item_product_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  item_name: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  item_code: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true,
  },
  barcode: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true,
  },
  image: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  item_product_category_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  item_pack_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  base_item_pack_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  item_value_per_pack: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 1.0,
  },
  selling_price: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
  },
  min_stock_alert: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  max_per_order: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  item_sale_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  vat_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 2,
  },
  add_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
});

export default ItemProduct;
