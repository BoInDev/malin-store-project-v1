import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const Warehouse = sequelize.define("tb_warehouse", {
  warehouse_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  warehouse_name: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  branch_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  warehouse_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  parent_warehouse_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  warehouse_level: {
    type: DataTypes.ENUM("main", "branch", "shop"),
    defaultValue: "shop",
  },
  min_stock_level: {
    type: DataTypes.INTEGER,
    defaultValue: 10,
  },
  add_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  date_add: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  is_shelf:       { type: DataTypes.BOOLEAN, defaultValue: false },
  is_main:        { type: DataTypes.BOOLEAN, defaultValue: false },
  warehouse_code: { type: DataTypes.STRING(20), allowNull: true },
  description:    { type: DataTypes.TEXT, allowNull: true },
});

export default Warehouse;
