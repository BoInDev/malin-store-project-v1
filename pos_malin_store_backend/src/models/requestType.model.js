import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const RequestType = sequelize.define("tb_request_type", {
  request_type_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  request_type_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
});

export default RequestType;
