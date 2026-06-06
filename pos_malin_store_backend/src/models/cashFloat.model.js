import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const CashFloat = sequelize.define(
  "tb_cash_float",
  {
    float_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    branch_id: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    employee_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    open_amount: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0,
    },
    close_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
    },
    expected_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
    },
    difference: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
    },
    cash_sales_total: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0,
    },
    transfer_sales_total: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0,
    },
    total_change_given: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0,
    },
    note: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
    },
    opened_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    closed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    closed_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    timestamps: false,
  }
);

export default CashFloat;
