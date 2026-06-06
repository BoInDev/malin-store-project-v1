import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const SubHeader = sequelize.define("tbl_sub_header", {
  sub_header_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  sub_header_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  header_title_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  icon_code: {
    type: DataTypes.STRING(50),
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
});

export default SubHeader;
