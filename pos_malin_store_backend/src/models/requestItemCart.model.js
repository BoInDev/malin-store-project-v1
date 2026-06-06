import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const RequestItemCart = sequelize.define("tb_request_item_cart", {
  request_item_cart_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  warehouse_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  item_product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  item_pack_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  request_values: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  base_request_values: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  add_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  date_add: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  request_uuid: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
});

export default RequestItemCart;
