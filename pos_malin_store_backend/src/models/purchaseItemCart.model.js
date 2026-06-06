import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PurchaseItemCart = sequelize.define("tb_purchase_item_cart", {
  purchase_item_cart_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  item_product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  item_pack_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  purchase_values: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  base_purchase_values: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  price_purchase: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  price_service: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0.0,
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  created_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  purchase_uuid: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
});

export default PurchaseItemCart;
