import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const WarehouseType = sequelize.define("tb_warehouse_type", {
  warehouse_type_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  warehouse_type_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
});

export default WarehouseType;
