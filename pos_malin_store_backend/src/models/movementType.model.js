import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const MovementType = sequelize.define("tb_movements_type", {
  movement_type_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  movement_type_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  is_positive: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
  },
});

export default MovementType;
