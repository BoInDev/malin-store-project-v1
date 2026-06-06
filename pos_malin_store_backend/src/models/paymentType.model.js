import { DataTypes } from "sequelize";
import sequelize from "../config/db.config.js";

const PaymentType = sequelize.define("tb_payment_type", {
  payment_type_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  payment_type_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
});

export default PaymentType;
