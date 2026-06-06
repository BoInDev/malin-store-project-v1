import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const RoleUsePage = sequelize.define(
  "tbl_role_use_page",
  {
    role_use_page_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    role_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    header_title_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    sub_header_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    page_title_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    action_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    is_allowed: {
      type: DataTypes.TINYINT(1),
      allowNull: false,
      defaultValue: 1,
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

export default RoleUsePage;
