import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const WarehouseControl = sequelize.define("tbl_warehouse_control", {
  warehouse_control_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  warehouse_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
});

export default WarehouseControl;
