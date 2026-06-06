import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PaymentStatus = sequelize.define("tb_payment_status", {
  payment_status_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  payment_status_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
});

export default PaymentStatus;
