import { Op } from "sequelize";
import db from "../models/index.js";

const {
  SaleItem,
  SaleItemDetail,
  Customer,
  Employee,
  PaymentStatus,
  PaymentType,
  ItemProduct,
  ItemPackType,
  ItemProductCategory,
} = db;

const detailInclude = [
  {
    model: ItemProduct,
    as: "product",
    include: [
      { model: ItemPackType, as: "packType" },
      { model: ItemProductCategory, as: "category" },
    ],
  },
];

const saleInclude = [
  { model: Customer, as: "customer", attributes: { exclude: ["password"] } },
  { model: Employee, as: "employee", attributes: ["employee_id", "first_name", "last_name"] },
  { model: PaymentStatus, as: "paymentStatus" },
  { model: PaymentType, as: "paymentType" },
  { model: SaleItemDetail, as: "details", include: detailInclude },
];

// ============================================
// Sale List
// ============================================
export const findAllPaginated = async ({
  limit,
  offset,
  search,
  payment_status_id,
  payment_type_id,
  date_from,
  date_to,
  customer_id,
  add_by,
}) => {
  const where = {};
  if (search) where.sale_bill_number = { [Op.like]: `%${search}%` };
  if (payment_status_id) where.payment_status_id = payment_status_id;
  if (payment_type_id) where.payment_type_id = payment_type_id;
  if (customer_id) where.customer_id = customer_id;
  if (add_by) where.add_by = add_by;
  if (date_from || date_to) {
    where.add_date = {};
    if (date_from) where.add_date[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to);
      end.setHours(23, 59, 59, 999);
      where.add_date[Op.lte] = end;
    }
  }

  return await SaleItem.findAndCountAll({
    where,
    limit,
    offset,
    include: [
      { model: Customer, as: "customer", attributes: ["customer_id", "first_name", "last_name", "phone_number"] },
      { model: PaymentStatus, as: "paymentStatus" },
      { model: PaymentType, as: "paymentType" },
      { model: Employee, as: "employee", attributes: ["employee_id", "first_name", "last_name"] },
    ],
    order: [["sale_item_id", "DESC"]],
    distinct: true,
  });
};

export const findById = async (sale_item_id) => {
  return await SaleItem.findByPk(sale_item_id, { include: saleInclude });
};

export const findByBill = async (sale_bill_number) => {
  return await SaleItem.findOne({ where: { sale_bill_number } });
};

export const create = async (data) => {
  return await SaleItem.create(data);
};

export const update = async (sale_item_id, data) => {
  return await SaleItem.update(data, { where: { sale_item_id } });
};

// ============================================
// Sale Detail
// ============================================
export const createDetailBulk = async (details) => {
  return await SaleItemDetail.bulkCreate(details);
};

// ============================================
// Payment Status & Type
// ============================================
export const findAllPaymentStatuses = async () => {
  return await PaymentStatus.findAll({ order: [["payment_status_id", "ASC"]] });
};

export const findAllPaymentTypes = async () => {
  return await PaymentType.findAll({ order: [["payment_type_id", "ASC"]] });
};

// ============================================
// Generate bill number
// ============================================
export const generateBillNumber = async () => {
  const year = new Date().getFullYear();
  const last = await SaleItem.findOne({ order: [["sale_item_id", "DESC"]] });
  const seq = last ? last.sale_item_id + 1 : 1;
  return `SALE-${year}-${String(seq).padStart(4, "0")}`;
};

// ============================================
// Dashboard / Summary
// ============================================
export const getSalesSummaryToday = async () => {
  // Use MySQL DATE() + CURDATE() to avoid Node.js timezone mismatch.
  // Sequelize sets session time_zone='+07:00', so CURDATE() returns Laos date correctly.
  return await SaleItem.findAll({
    where: {
      [Op.and]: [
        db.sequelize.where(
          db.sequelize.fn("DATE", db.sequelize.col("add_date")),
          db.sequelize.fn("CURDATE")
        ),
        { payment_status_id: 1 },
      ],
    },
    attributes: [
      [db.sequelize.fn("COUNT", db.sequelize.col("sale_item_id")), "total_bills"],
      [db.sequelize.fn("SUM", db.sequelize.col("grand_total_price")), "total_revenue"],
    ],
  });
};

// ============================================
// Profit Summary (approximate — uses last unit_cost per product)
// ============================================
export const getSalesProfitSummary = async ({ date_from, date_to }) => {
  let dateWhere = "";
  const replacements = {};

  if (date_from) {
    dateWhere += " AND DATE(si.add_date) >= :date_from";
    replacements.date_from = date_from;
  }
  if (date_to) {
    dateWhere += " AND DATE(si.add_date) <= :date_to";
    replacements.date_to = date_to;
  }

  const rows = await db.sequelize.query(
    `SELECT
       COALESCE(SUM(si.grand_total_price), 0)          AS total_revenue,
       COALESCE(SUM(sid.quantity * sid.unit_cost), 0)  AS total_cost
     FROM tb_sale_item si
     INNER JOIN tb_sale_item_detail sid ON sid.sale_item_id = si.sale_item_id
     WHERE si.payment_status_id = 1
     ${dateWhere}`,
    { type: db.sequelize.QueryTypes.SELECT, replacements }
  );

  const revenue = parseFloat(rows[0]?.total_revenue || 0);
  const cost    = parseFloat(rows[0]?.total_cost    || 0);
  const profit  = revenue - cost;
  const margin  = revenue > 0 ? parseFloat(((profit / revenue) * 100).toFixed(2)) : 0;

  return { total_revenue: revenue, total_cost: cost, total_profit: profit, profit_margin: margin };
};

// ============================================
// Customer Orders (status_bill_id=1, payment_status_id=2)
// ============================================
export const findCustomerOrders = async ({ limit, offset, search, date_from, date_to }) => {
  const where = { status_bill_id: 1, payment_status_id: 2 };
  if (search) where.sale_bill_number = { [Op.like]: `%${search}%` };
  if (date_from || date_to) {
    where.add_date = {};
    if (date_from) where.add_date[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to);
      end.setHours(23, 59, 59, 999);
      where.add_date[Op.lte] = end;
    }
  }
  return await SaleItem.findAndCountAll({
    where,
    limit,
    offset,
    include: [
      { model: Customer, as: "customer", attributes: ["customer_id", "first_name", "last_name", "phone_number"] },
      { model: PaymentStatus, as: "paymentStatus" },
      { model: PaymentType, as: "paymentType" },
      { model: SaleItemDetail, as: "details", include: detailInclude },
    ],
    order: [["sale_item_id", "DESC"]],
    distinct: true,
  });
};

// ============================================
// Sales by date range (grouped by day)
// ============================================
export const getSalesByDateRange = async ({ date_from, date_to }) => {
  const where = { payment_status_id: 1 };
  if (date_from || date_to) {
    where.add_date = {};
    if (date_from) where.add_date[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to);
      end.setHours(23, 59, 59, 999);
      where.add_date[Op.lte] = end;
    }
  }
  return await SaleItem.findAll({
    where,
    attributes: [
      [db.sequelize.fn("DATE", db.sequelize.col("add_date")), "date"],
      [db.sequelize.fn("COUNT", db.sequelize.col("sale_item_id")), "total_bills"],
      [db.sequelize.fn("SUM", db.sequelize.col("grand_total_price")), "total_revenue"],
    ],
    group: [db.sequelize.fn("DATE", db.sequelize.col("add_date"))],
    order: [[db.sequelize.literal("date"), "ASC"]],
  });
};

export const getTopSellingProducts = async ({ limit = 10, date_from, date_to, sort_by = "revenue" }) => {
  const where = {};
  if (date_from || date_to) {
    where["$sale.add_date$"] = {};
    if (date_from) where["$sale.add_date$"][Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to);
      end.setHours(23, 59, 59, 999);
      where["$sale.add_date$"][Op.lte] = end;
    }
  }

  const orderCol = sort_by === "qty" ? "total_qty" : "total_revenue";

  return await SaleItemDetail.findAll({
    where,
    include: [
      { model: SaleItem, as: "sale", attributes: [] },
      {
        model: ItemProduct,
        as: "product",
        include: [{ model: ItemPackType, as: "packType" }],
      },
    ],
    attributes: [
      "item_product_id",
      [db.sequelize.fn("SUM", db.sequelize.col("quantity")), "total_qty"],
      [db.sequelize.fn("SUM", db.sequelize.col("total_price")), "total_revenue"],
      [db.sequelize.fn("COUNT", db.sequelize.col("sale_item_detail_id")), "count"],
    ],
    group: ["item_product_id"],
    order: [[db.sequelize.literal(orderCol), "DESC"]],
    limit,
  });
};