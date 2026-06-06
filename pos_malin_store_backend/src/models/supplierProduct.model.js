import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const SupplierProduct = sequelize.define("tb_supplier_products", {
  supplier_product_id: {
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
  supplier_product_code: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  lead_time_days: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  buying_status: {
    type: DataTypes.ENUM("active", "inactive"),
    defaultValue: "active",
  },
});

export default SupplierProduct;
