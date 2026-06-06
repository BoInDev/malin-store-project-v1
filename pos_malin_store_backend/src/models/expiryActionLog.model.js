import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const ExpiryActionLog = sequelize.define("tb_expiry_action_log", {
  log_id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  item_product_id: { type: DataTypes.INTEGER, allowNull: false },
  batch_number:    { type: DataTypes.STRING(50), allowNull: true },
  warehouse_id:    { type: DataTypes.INTEGER, allowNull: true },
  expiry_date:     { type: DataTypes.DATEONLY, allowNull: true },
  action_type: {
    type: DataTypes.ENUM("discount_applied", "promo_created", "write_off", "returned_supplier", "status_changed"),
    allowNull: false,
  },
  old_status:  { type: DataTypes.STRING(50), allowNull: true },
  new_status:  { type: DataTypes.STRING(50), allowNull: true },
  quantity:    { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  promo_id:    { type: DataTypes.INTEGER, allowNull: true },
  performed_by:{ type: DataTypes.INTEGER, allowNull: true },
  notes:       { type: DataTypes.TEXT, allowNull: true },
  created_at:  { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false });

export default ExpiryActionLog;
