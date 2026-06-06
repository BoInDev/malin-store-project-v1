import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const ItemProductCategory = sequelize.define("tb_item_product_category", {
  item_product_category_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  item_product_category_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
});

export default ItemProductCategory;
