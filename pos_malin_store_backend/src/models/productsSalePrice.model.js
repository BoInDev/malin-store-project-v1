import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const ProductsSalePrice = sequelize.define("tb_products_sale_price", {
  price_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  branch_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  selling_price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  discount_price: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0.0,
  },
  effective_date_from: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  effective_date_to: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
});

export default ProductsSalePrice;
