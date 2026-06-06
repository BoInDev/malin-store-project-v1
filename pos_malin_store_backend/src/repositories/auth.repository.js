import db from "../models/index.js";

const { Employee, Customer, Role, Position, Depart, Warehouse } = db;

// ============================================
// Find Employee by Phone
// ============================================
export const findEmployeeByPhone = async (phone_number) => {
  return await Employee.findOne({
    where: { phone_number },
    include: [
      { model: Role, as: "role" },
      { model: Position, as: "position" },
      { model: Depart, as: "depart" },
      { model: Warehouse, as: "warehouse", attributes: ["warehouse_id", "warehouse_name"], required: false },
    ],
  });
};

// ============================================
// Find Customer by Phone
// ============================================
export const findCustomerByPhone = async (phone_number) => {
  return await Customer.findOne({
    where: { phone_number },
    include: [{ model: Role, as: "role" }],
  });
};

// ============================================
// Find Employee by ID
// ============================================
export const findEmployeeById = async (employee_id) => {
  return await Employee.findByPk(employee_id, {
    include: [
      { model: Role, as: "role" },
      { model: Position, as: "position" },
      { model: Depart, as: "depart" },
      { model: Warehouse, as: "warehouse", attributes: ["warehouse_id", "warehouse_name"], required: false },
    ],
    attributes: { exclude: ["password"] },
  });
};

// ============================================
// Find Customer by ID
// ============================================
export const findCustomerById = async (customer_id) => {
  return await Customer.findByPk(customer_id, {
    include: [{ model: Role, as: "role" }],
    attributes: { exclude: ["password"] },
  });
};

// ============================================
// Register Employee
// ============================================
export const createEmployee = async (data) => {
  return await Employee.create(data);
};

// ============================================
// Register Customer
// ============================================
export const createCustomer = async (data) => {
  return await Customer.create(data);
};

// ============================================
// Update Employee Password
// ============================================
export const updateEmployeePassword = async (employee_id, hashedPassword) => {
  return await Employee.update(
    { password: hashedPassword, updated_at: new Date() },
    { where: { employee_id } }
  );
};

// ============================================
// Update Customer Password
// ============================================
export const updateCustomerPassword = async (customer_id, hashedPassword) => {
  return await Customer.update(
    { password: hashedPassword, updated_at: new Date() },
    { where: { customer_id } }
  );
};