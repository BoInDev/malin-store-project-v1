import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const Customer = sequelize.define("tb_customers", {
  customer_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  first_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  last_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  phone_number: {
    type: DataTypes.STRING(20),
    allowNull: true,
    unique: true,
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  image: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  role_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  points: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  tier_id: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  total_earned_points: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  total_spent: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
  },
  total_spent_12m: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
  },
  group_id: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
});

export default Customer;
