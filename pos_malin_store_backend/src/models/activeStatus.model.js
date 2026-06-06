import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const ActiveStatus = sequelize.define("tb_active_status", {
  active_status_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  active_status_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
});

export default ActiveStatus;
