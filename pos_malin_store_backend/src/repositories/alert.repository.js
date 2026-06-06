import { Op } from "sequelize";
import db from "../models/index.js";

const { WarehouseStock, ItemProduct, Warehouse, Request, StockAlertConfig } = db;

// ============================================================
// Low stock products
// ============================================================
export const getLowStockProducts = async (warehouseId = null) => {
  const stockWhere = warehouseId ? { warehouse_id: warehouseId } : {};

  const configs = await StockAlertConfig.findAll({ where: { is_active: true } });

  const stocks = await WarehouseStock.findAll({
    where: stockWhere,
    include: [
      { model: ItemProduct, as: "product", attributes: ["item_product_id","item_name","item_code"] },
      { model: Warehouse,   as: "warehouse", attributes: ["warehouse_id","warehouse_name"] },
    ],
  });

  return stocks
    .filter((s) => {
      const cfg = configs.find(
        (c) => c.item_product_id === s.product_id &&
               (!c.warehouse_id || c.warehouse_id === s.warehouse_id)
      );
      const minQty = cfg ? parseFloat(cfg.min_quantity) : 10;
      return parseFloat(s.total_quantity) <= minQty;
    })
    .map((s) => {
      const cfg = configs.find((c) => c.item_product_id === s.product_id);
      return {
        stock_id:          s.stock_id,
        warehouse_id:      s.warehouse_id,
        warehouse_name:    s.warehouse?.warehouse_name,
        item_product_id:   s.product_id,
        item_product_name: s.product?.item_name,
        item_product_code: s.product?.item_code,
        total_quantity:    parseFloat(s.total_quantity),
        min_quantity:      cfg ? parseFloat(cfg.min_quantity) : 10,
        reorder_quantity:  cfg ? parseFloat(cfg.reorder_quantity) : 50,
      };
    })
    .sort((a, b) => a.total_quantity - b.total_quantity);
};

// ============================================================
// Expiring products
// ============================================================
export const getExpiringProducts = async (daysAhead = 30) => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + daysAhead);

  const stocks = await WarehouseStock.findAll({
    where: {
      expiry_date: { [Op.between]: [new Date(), cutoff] },
      total_quantity: { [Op.gt]: 0 },
    },
    include: [
      { model: ItemProduct, as: "product", attributes: ["item_product_id","item_name","item_code"] },
      { model: Warehouse,   as: "warehouse", attributes: ["warehouse_id","warehouse_name"] },
    ],
    order: [["expiry_date","ASC"]],
  });

  return stocks.map((s) => {
    const msLeft = new Date(s.expiry_date).getTime() - Date.now();
    const days_until_expiry = Math.ceil(msLeft / 86400000);
    return {
      stock_id:          s.stock_id,
      item_product_id:   s.product_id,
      item_name:         s.product?.item_name ?? "—",
      item_code:         s.product?.item_code ?? null,
      warehouse_id:      s.warehouse_id,
      warehouse_name:    s.warehouse?.warehouse_name ?? "—",
      quantity:          parseFloat(s.total_quantity),
      expiry_date:       s.expiry_date,
      days_until_expiry,
    };
  });
};

// ============================================================
// Urgent requests
// ============================================================
export const getUrgentRequests = async () =>
  Request.findAll({
    where: {
      priority: "urgent",
      status: { [Op.notIn]: ["completed","cancelled","rejected"] },
    },
    order: [["request_id","DESC"]],
  });

// ============================================================
// Alert summary
// ============================================================
export const generateAlertSummary = async () => {
  const [lowStock, expiring, urgentRequests] = await Promise.all([
    getLowStockProducts(),
    getExpiringProducts(30),
    getUrgentRequests(),
  ]);
  return {
    low_stock_count:      lowStock.length,
    expiring_count:       expiring.length,
    urgent_request_count: urgentRequests.length,
  };
};

// ============================================================
// Alert config CRUD
// ============================================================
export const getConfigs = async () =>
  StockAlertConfig.findAll({
    include: [
      { model: db.ItemProduct, as: "product", attributes: ["item_product_id","item_name"], required: false },
      { model: Warehouse, as: "warehouse",    attributes: ["warehouse_id","warehouse_name"], required: false },
    ],
  });

export const upsertConfig = async ({ warehouse_id, item_product_id, min_quantity, reorder_quantity }) => {
  const [cfg] = await StockAlertConfig.findOrCreate({
    where: { warehouse_id: warehouse_id || null, item_product_id: item_product_id || null },
  });
  return cfg.update({ min_quantity, reorder_quantity, is_active: true });
};
