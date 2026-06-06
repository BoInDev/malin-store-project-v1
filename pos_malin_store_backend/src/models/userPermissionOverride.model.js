import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const UserPermissionOverride = sequelize.define(
  "tbl_user_permission_override",
  {
    override_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    user_type: {
      type: DataTypes.ENUM("employee", "customer"),
      allowNull: false,
      defaultValue: "employee",
    },
    header_title_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    sub_header_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    page_title_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    action_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    is_allowed: {
      type: DataTypes.TINYINT(1),
      allowNull: false,
      defaultValue: 1,
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    timestamps: false,
  }
);

export default UserPermissionOverride;
