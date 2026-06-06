import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const ItemSaleType = sequelize.define("tb_item_sale_type", {
  item_sale_type_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  item_sale_type_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
});

export default ItemSaleType;
