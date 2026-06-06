import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PageTitle = sequelize.define("tbl_page_title", {
  page_title_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  page_title_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  page_title_file_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  sub_header_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
});

export default PageTitle;
