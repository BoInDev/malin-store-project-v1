import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const Supplier = sequelize.define("tb_suppliers", {
  supplier_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  supplier_name: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  supplier_code: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true,
  },
  phone_number: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
});

export default Supplier;
