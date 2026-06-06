import { Op, fn, col, literal } from "sequelize";
import db from "../models/index.js";

const {
  SaleItem,
  SaleItemDetail,
  ItemProduct,
  ItemProductCategory,
  ItemPackType,
  Customer,
  PaymentType,
  Purchase,
  WarehouseStock,
  Warehouse,
} = db;

// ============================================
// 1. Sales by Date Range
// GET /api/reports/sales-by-date?from=&to=
// ============================================
export const getSalesByDate = async ({ date_from, date_to }) => {
  const where = {};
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
      [fn("DATE", col("add_date")), "sale_date"],
      [fn("COUNT", col("sale_item_id")), "total_bills"],
      [fn("SUM", col("grand_total_price")), "total_revenue"],
    ],
    group: [fn("DATE", col("add_date"))],
    order: [[literal("sale_date"), "ASC"]],
    raw: true,
  });
};

// ============================================
// 2. Top Products by Sales Quantity
// GET /api/reports/top-products?limit=10
// ============================================
export const getTopProducts = async (limit = 10) => {
  return await SaleItemDetail.findAll({
    attributes: [
      "item_product_id",
      [fn("SUM", col("tb_sale_item_detail.quantity")), "total_sold"],
      [fn("SUM", col("tb_sale_item_detail.total_price")), "total_revenue"],
      [fn("COUNT", col("tb_sale_item_detail.sale_item_id")), "total_orders"],
    ],
    include: [
      {
        model: ItemProduct,
        as: "product",
        attributes: ["item_product_id", "item_name", "item_code"],
        include: [
          { model: ItemPackType, as: "packType", attributes: ["item_pack_type_id", "item_pack_type_name"] },
          { model: ItemProductCategory, as: "category", attributes: ["item_product_category_id", "item_product_category_name"] },
        ],
      },
    ],
    group: ["item_product_id", "product.item_product_id", "product.packType.item_pack_type_id", "product.category.item_product_category_id"],
    order: [[fn("SUM", col("tb_sale_item_detail.quantity")), "DESC"]],
    limit: parseInt(limit),
    subQuery: false,
  });
};

// ============================================
// 3. Top Customers by Purchase Amount
// GET /api/reports/top-customers?limit=10
// ============================================
export const getTopCustomers = async (limit = 10) => {
  return await SaleItem.findAll({
    where: {
      customer_id: { [Op.not]: null },
    },
    attributes: [
      "customer_id",
      [fn("COUNT", col("tb_sale_item.sale_item_id")), "total_orders"],
      [fn("SUM", col("grand_total_price")), "total_spent"],
    ],
    include: [
      {
        model: Customer,
        as: "customer",
        attributes: ["customer_id", "customer_name", "customer_phone", "points"],
      },
    ],
    group: ["customer_id", "customer.customer_id"],
    order: [[fn("SUM", col("grand_total_price")), "DESC"]],
    limit: parseInt(limit),
    subQuery: false,
  });
};

// ============================================
// 4. Low Stock Report
// GET /api/reports/stock-low?threshold=10
// ============================================
export const getLowStock = async (threshold = 10) => {
  return await WarehouseStock.findAll({
    where: {
      total_quantity: { [Op.lte]: parseFloat(threshold) },
    },
    include: [
      {
        model: ItemProduct,
        as: "product",
        attributes: ["item_product_id", "item_name", "item_code"],
        include: [{ model: ItemProductCategory, as: "category", attributes: ["category_id", "category_name"] }],
      },
      {
        model: Warehouse,
        as: "warehouse",
        attributes: ["warehouse_id", "warehouse_name"],
      },
    ],
    order: [["total_quantity", "ASC"]],
  });
};

// ============================================
// 5. Sales by Payment Type
// GET /api/reports/sales-by-payment-type
// ============================================
export const getSalesByPaymentType = async () => {
  return await SaleItem.findAll({
    attributes: [
      "payment_type_id",
      [fn("COUNT", col("tb_sale_item.sale_item_id")), "total_bills"],
      [fn("SUM", col("grand_total_price")), "total_revenue"],
    ],
    include: [
      {
        model: PaymentType,
        as: "paymentType",
        attributes: ["payment_type_id", "payment_type_name"],
      },
    ],
    group: ["payment_type_id", "paymentType.payment_type_id"],
    order: [[fn("SUM", col("grand_total_price")), "DESC"]],
    subQuery: false,
  });
};

// ============================================
// 6. Purchases Summary by Date
// GET /api/reports/purchases-summary?from=&to=
// ============================================
export const getPurchasesSummary = async ({ date_from, date_to }) => {
  const where = {};
  if (date_from || date_to) {
    where.purchase_date = {};
    if (date_from) where.purchase_date[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to);
      end.setHours(23, 59, 59, 999);
      where.purchase_date[Op.lte] = end;
    }
  }

  return await Purchase.findAll({
    where,
    attributes: [
      [fn("DATE", col("purchase_date")), "purchase_day"],
      [fn("COUNT", col("purchase_id")), "total_bills"],
      [fn("SUM", col("purchase_total_price")), "total_cost"],
    ],
    group: [fn("DATE", col("purchase_date"))],
    order: [[literal("purchase_day"), "ASC"]],
    raw: true,
  });
};

// ============================================
// 7. Dashboard Overview
// GET /api/reports/dashboard
// ============================================
export const getDashboard = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const [todaySales, totalProducts, totalCustomers, recentOrders] = await Promise.all([
    SaleItem.findOne({
      where: { add_date: { [Op.between]: [today, todayEnd] } },
      attributes: [
        [fn("COUNT", col("sale_item_id")), "total_bills"],
        [fn("SUM", col("grand_total_price")), "total_revenue"],
      ],
      raw: true,
    }),
    ItemProduct.count({ where: { status_id: 1 } }),
    Customer.count(),
    SaleItem.findAll({
      order: [["sale_item_id", "DESC"]],
      limit: 5,
      include: [
        { model: Customer, as: "customer", attributes: ["customer_id", "first_name", "last_name"] },
        { model: PaymentType, as: "paymentType", attributes: ["payment_type_id", "payment_type_name"] },
      ],
      attributes: ["sale_item_id", "sale_bill_number", "grand_total_price", "add_date", "payment_status_id"],
    }),
  ]);

  return {
    today_sales: {
      total_bills: parseInt(todaySales?.total_bills || 0),
      total_revenue: parseFloat(todaySales?.total_revenue || 0),
    },
    total_products: totalProducts,
    total_customers: totalCustomers,
    recent_orders: recentOrders,
  };
};
