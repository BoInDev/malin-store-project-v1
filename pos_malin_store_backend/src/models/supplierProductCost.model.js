import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const SupplierProductCost = sequelize.define("tb_supplier_products_cost", {
  cost_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  supplier_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  cost_price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  currency_code: {
    type: DataTypes.STRING(3),
    defaultValue: "LAK",
  },
  effective_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
});

export default SupplierProductCost;
