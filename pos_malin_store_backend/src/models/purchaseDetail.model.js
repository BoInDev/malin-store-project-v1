import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PurchaseDetail = sequelize.define(
  "tb_purchase_detail",
  {
    purchase_detail_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    purchase_id: { type: DataTypes.INTEGER, allowNull: false },
    item_product_id: { type: DataTypes.INTEGER, allowNull: false },
    item_pack_type_id: { type: DataTypes.INTEGER, allowNull: false },

    // Legacy fields (kept for backward compat)
    purchase_values: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
    base_purchase_values: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
    price_purchase: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
    price_service: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    purchase_uuid: { type: DataTypes.STRING(100), allowNull: true },

    // New fields
    quantity_ordered: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    quantity_received: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    unit_cost: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    discount_amount: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    total_price: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    expiry_date: { type: DataTypes.DATEONLY, allowNull: true },
    production_date: { type: DataTypes.DATEONLY, allowNull: true },
    batch_number: { type: DataTypes.STRING(50), allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },

    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    timestamps: false,
  }
);

export default PurchaseDetail;
