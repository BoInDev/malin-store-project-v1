import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const VatType = sequelize.define(
  "tb_vat_type",
  {
    vat_type_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    vat_name:    { type: DataTypes.STRING(100), allowNull: false },
    vat_rate:    { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
    description: { type: DataTypes.STRING(255), allowNull: true },
  },
  { timestamps: false }
);

export default VatType;
