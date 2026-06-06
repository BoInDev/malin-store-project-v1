import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PurchaseItemPart = sequelize.define("tb_purchase_item_part", {
  item_part_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  purchase_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  quantity: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  expiry_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
});

export default PurchaseItemPart;
