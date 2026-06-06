import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const Settings = sequelize.define(
  "tb_settings",
  {
    id:            { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    vat_enabled:         { type: DataTypes.TINYINT(1), defaultValue: 1 },
    vat_inclusive:       { type: DataTypes.TINYINT(1), defaultValue: 0 },
    points_enabled:      { type: DataTypes.TINYINT(1), defaultValue: 1 },
    points_earn_per:     { type: DataTypes.INTEGER, defaultValue: 10000 },
    points_redeem_per:   { type: DataTypes.INTEGER, defaultValue: 100 },
    points_redeem_value: { type: DataTypes.INTEGER, defaultValue: 10000 },
    updated_at:          { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_by:          { type: DataTypes.INTEGER, allowNull: true },
  },
  { timestamps: false }
);

export default Settings;
