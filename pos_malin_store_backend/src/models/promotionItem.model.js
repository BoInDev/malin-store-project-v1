import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PromotionItem = sequelize.define("tb_promotion_items", {
  item_id:                  { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  promo_id:                 { type: DataTypes.INTEGER, allowNull: false },
  item_product_id:          { type: DataTypes.INTEGER, allowNull: true },
  item_product_category_id: { type: DataTypes.INTEGER, allowNull: true },
}, { timestamps: false });

export default PromotionItem;
