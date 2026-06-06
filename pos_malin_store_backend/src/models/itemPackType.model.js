import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const ItemPackType = sequelize.define("tb_item_pack_type", {
  item_pack_type_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  item_pack_type_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
});

export default ItemPackType;
