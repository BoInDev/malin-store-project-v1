import { Op } from "sequelize";
import db from "../models/index.js";

const { Role, Employee, Customer } = db;

// ============================================
// Find All with pagination + search
// ============================================
export const findAllPaginated = async ({ limit, offset, search }) => {
  const where = {};
  if (search) {
    where.role_name = { [Op.like]: `%${search}%` };
  }

  return await Role.findAndCountAll({
    where,
    limit,
    offset,
    order: [["role_id", "ASC"]],
  });
};

// ============================================
// Find All (no pagination)
// ============================================
export const findAll = async () => {
  return await Role.findAll({
    order: [["role_id", "ASC"]],
  });
};

// ============================================
// Find by ID
// ============================================
export const findById = async (role_id) => {
  return await Role.findByPk(role_id);
};

// ============================================
// Find by name (check duplicate)
// ============================================
export const findByName = async (role_name) => {
  return await Role.findOne({ where: { role_name } });
};

// ============================================
// Create
// ============================================
export const create = async (data) => {
  return await Role.create(data);
};

// ============================================
// Update
// ============================================
export const update = async (role_id, data) => {
  return await Role.update(data, { where: { role_id } });
};

// ============================================
// Delete
// ============================================
export const remove = async (role_id) => {
  return await Role.destroy({ where: { role_id } });
};

// ============================================
// Count users (employees + customers) with this role
// ============================================
export const countUsers = async (role_id) => {
  const [empCount, custCount] = await Promise.all([
    Employee.count({ where: { role_id } }),
    Customer.count({ where: { role_id } }),
  ]);
  return empCount + custCount;
};