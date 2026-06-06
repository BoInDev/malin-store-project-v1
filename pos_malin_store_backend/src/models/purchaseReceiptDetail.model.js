import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PurchaseReceiptDetail = sequelize.define(
  "tb_purchase_receipt_detail",
  {
    receipt_detail_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    receipt_id: { type: DataTypes.INTEGER, allowNull: false },
    po_detail_id: { type: DataTypes.INTEGER, allowNull: false },
    item_product_id: { type: DataTypes.INTEGER, allowNull: false },
    quantity_received: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    unit_cost: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    expiry_date: { type: DataTypes.DATEONLY, allowNull: true },
    production_date: { type: DataTypes.DATEONLY, allowNull: true },
    batch_number: { type: DataTypes.STRING(50), allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    timestamps: false,
  }
);

export default PurchaseReceiptDetail;
