import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const RequestStatus = sequelize.define("tb_request_status", {
  request_status_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  request_status_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
});

export default RequestStatus;
