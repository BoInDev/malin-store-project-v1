import { Op } from "sequelize";
import db from "../models/index.js";

const { Customer, Role, SaleItem, SaleItemDetail, ItemProduct } = db;

// ============================================
// Find All Paginated
// ============================================
export const findAllPaginated = async ({ limit, offset, search, role_id }) => {
  const where = {};
  if (role_id) where.role_id = role_id;

  if (search) {
    where[Op.or] = [
      { first_name: { [Op.like]: `%${search}%` } },
      { last_name: { [Op.like]: `%${search}%` } },
      { phone_number: { [Op.like]: `%${search}%` } },
    ];
  }

  return await Customer.findAndCountAll({
    where,
    limit,
    offset,
    include: [{ model: Role, as: "role" }],
    attributes: { exclude: ["password"] },
    order: [["customer_id", "DESC"]],
  });
};

// ============================================
// Find All (no pagination)
// ============================================
export const findAll = async () => {
  return await Customer.findAll({
    include: [{ model: Role, as: "role" }],
    attributes: { exclude: ["password"] },
    order: [["customer_id", "ASC"]],
  });
};

// ============================================
// Find By ID (no sales)
// ============================================
export const findById = async (customer_id) => {
  return await Customer.findByPk(customer_id, {
    include: [{ model: Role, as: "role" }],
    attributes: { exclude: ["password"] },
  });
};

// ============================================
// Find By ID with Sale History
// ============================================
export const findByIdWithSales = async (customer_id) => {
  return await Customer.findByPk(customer_id, {
    include: [
      { model: Role, as: "role" },
      {
        model: SaleItem,
        as: "sales",
        limit: 10,
        order: [["add_date", "DESC"]],
        attributes: [
          "sale_item_id",
          "sale_bill_number",
          "grand_total_price",
          "payment_status_id",
          "add_date",
        ],
      },
    ],
    attributes: { exclude: ["password"] },
  });
};

// ============================================
// Find By Phone
// ============================================
export const findByPhone = async (phone_number) => {
  return await Customer.findOne({ where: { phone_number } });
};

// ============================================
// Create
// ============================================
export const create = async (data) => {
  return await Customer.create(data);
};

// ============================================
// Update
// ============================================
export const update = async (customer_id, data) => {
  return await Customer.update(data, { where: { customer_id } });
};

// ============================================
// Update Points
// ============================================
export const updatePoints = async (customer_id, points) => {
  return await Customer.update(
    { points, updated_at: new Date() },
    { where: { customer_id } }
  );
};

// ============================================
// Update Password
// ============================================
export const updatePassword = async (customer_id, hashedPassword) => {
  return await Customer.update(
    { password: hashedPassword, updated_at: new Date() },
    { where: { customer_id } }
  );
};

// ============================================
// Count Sales (check before delete)
// ============================================
export const countSales = async (customer_id) => {
  return await SaleItem.count({ where: { customer_id } });
};

// ============================================
// Remove
// ============================================
export const remove = async (customer_id) => {
  return await Customer.destroy({ where: { customer_id } });
};

// ============================================
// Top Customers by points + total spending
// ============================================
export const getTopCustomers = async (limit = 10) => {
  return await Customer.findAll({
    attributes: { exclude: ["password"] },
    include: [{ model: Role, as: "role" }],
    order: [["points", "DESC"]],
    limit: parseInt(limit),
  });
};

// ============================================
// Stats: total + active (has orders)
// ============================================
export const getStats = async () => {
  const [total, withOrders] = await Promise.all([
    Customer.count(),
    SaleItem.count({ col: "customer_id", distinct: true }),
  ]);
  return { total, with_orders: withOrders };
};
