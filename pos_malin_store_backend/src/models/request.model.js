import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const Request = sequelize.define("tb_request", {
  request_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  request_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  request_bill: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
  },
  request_status_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  request_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  request_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  request_number:    { type: DataTypes.STRING(50), allowNull: true },
  from_warehouse_id: { type: DataTypes.INTEGER, allowNull: true },
  to_warehouse_id:   { type: DataTypes.INTEGER, allowNull: true },
  branch_id:         { type: DataTypes.INTEGER, allowNull: true },
  priority:          { type: DataTypes.ENUM("normal", "urgent"), defaultValue: "normal" },
  reason:            { type: DataTypes.TEXT, allowNull: true },
  notes:             { type: DataTypes.TEXT, allowNull: true },
  approved_by:       { type: DataTypes.INTEGER, allowNull: true },
  approved_at:       { type: DataTypes.DATE, allowNull: true },
  rejected_by:       { type: DataTypes.INTEGER, allowNull: true },
  rejected_at:       { type: DataTypes.DATE, allowNull: true },
  rejected_reason:   { type: DataTypes.TEXT, allowNull: true },
  picked_by:         { type: DataTypes.INTEGER, allowNull: true },
  picked_at:         { type: DataTypes.DATE, allowNull: true },
  received_by:       { type: DataTypes.INTEGER, allowNull: true },
  received_at:       { type: DataTypes.DATE, allowNull: true },
  status: {
    type: DataTypes.ENUM("draft","pending","approved","rejected","picking","ready","completed","cancelled"),
    defaultValue: "pending",
  },
}, { timestamps: false });

export default Request;
