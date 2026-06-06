import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PriceHistory = sequelize.define("tb_price_history", {
  history_id:      { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  item_product_id: { type: DataTypes.INTEGER, allowNull: false },
  price_type:      { type: DataTypes.STRING(50), allowNull: true },
  old_price:       { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  new_price:       { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  change_reason:   { type: DataTypes.TEXT, allowNull: true },
  changed_by:      { type: DataTypes.INTEGER, allowNull: true },
  changed_at:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false });

export default PriceHistory;
