import { Op } from "sequelize";
import db from "../models/index.js";

const { Employee, Role, Position, Depart, Warehouse, SaleItem, StockMovement } = db;

const includeRelations = [
  { model: Role, as: "role" },
  { model: Position, as: "position" },
  { model: Depart, as: "depart" },
  { model: Warehouse, as: "warehouse", attributes: ["warehouse_id", "warehouse_name"], required: false },
];

export const findAllPaginated = async ({ limit, offset, search, role_id, depart_id }) => {
  const where = {};
  if (search) {
    where[Op.or] = [
      { first_name: { [Op.like]: `%${search}%` } },
      { last_name: { [Op.like]: `%${search}%` } },
      { phone_number: { [Op.like]: `%${search}%` } },
    ];
  }
  if (role_id) where.role_id = role_id;
  if (depart_id) where.depart_id = depart_id;

  return await Employee.findAndCountAll({
    where,
    limit,
    offset,
    include: includeRelations,
    attributes: { exclude: ["password"] },
    order: [["employee_id", "DESC"]],
  });
};

export const findAll = async () => {
  return await Employee.findAll({
    include: includeRelations,
    attributes: { exclude: ["password"] },
    order: [["employee_id", "ASC"]],
  });
};

export const findById = async (employee_id) => {
  return await Employee.findByPk(employee_id, {
    include: includeRelations,
    attributes: { exclude: ["password"] },
  });
};

export const findByPhone = async (phone_number) => {
  return await Employee.findOne({ where: { phone_number } });
};

export const create = async (data) => {
  return await Employee.create(data);
};

export const update = async (employee_id, data) => {
  return await Employee.update(data, { where: { employee_id } });
};

export const updatePassword = async (employee_id, hashedPassword) => {
  return await Employee.update(
    { password: hashedPassword, updated_at: new Date() },
    { where: { employee_id } }
  );
};

export const remove = async (employee_id) => {
  return await Employee.destroy({ where: { employee_id } });
};

// ============================================
// Count sale history (SaleItem.add_by + StockMovement.employee_id)
// ============================================
export const countSaleHistory = async (employee_id) => {
  const [saleCount, movementCount] = await Promise.all([
    SaleItem.count({ where: { add_by: employee_id } }),
    StockMovement.count({ where: { employee_id } }),
  ]);
  return saleCount + movementCount;
};

// ============================================
// Stats: count employees grouped by depart
// ============================================
export const getStatsByDepart = async () => {
  return await Employee.findAll({
    attributes: [
      "depart_id",
      [db.sequelize.fn("COUNT", db.sequelize.col("employee_id")), "total"],
    ],
    include: [{ model: Depart, as: "depart", attributes: ["depart_id", "depart_name"] }],
    group: ["depart_id", "depart.depart_id", "depart.depart_name"],
    raw: false,
  });
};