import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const HeaderTitle = sequelize.define("tbl_header_title", {
  header_title_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  header_title_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
});

export default HeaderTitle;
