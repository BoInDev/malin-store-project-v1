import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PermissionAction = sequelize.define(
  "tbl_permission_action",
  {
    action_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    action_key: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    action_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    action_icon: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    timestamps: false,
  }
);

export default PermissionAction;
