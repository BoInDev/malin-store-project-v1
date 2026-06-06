import { Op } from "sequelize";
import sequelize from "../config/db.config.js";
import {
  WarehouseStock,
  ItemProduct,
  ItemProductCategory,
  ItemPackType,
  Warehouse,
  ExpiryDiscountRule,
  ExpiryActionLog,
  Promotion,
  PromotionItem,
  StockMovement,
} from "../models/index.js";
import * as promoRepo from "./promotion.repository.js";

// ============================================================
// Expiry Rules CRUD
// ============================================================
export const getExpiryRules = async () => {
  return ExpiryDiscountRule.findAll({ order: [["days_before", "DESC"]] });
};

export const upsertExpiryRule = async (data) => {
  if (data.rule_id) {
    await ExpiryDiscountRule.update(data, { where: { rule_id: data.rule_id } });
    return ExpiryDiscountRule.findByPk(data.rule_id);
  }
  return ExpiryDiscountRule.create(data);
};

export const deleteExpiryRule = async (id) => {
  return ExpiryDiscountRule.destroy({ where: { rule_id: id } });
};

// ============================================================
// Get expiring products
// ============================================================
export const getExpiringProducts = async ({ warehouseId, daysAhead = 90, status } = {}) => {
  const now = new Date();
  const cutoff = new Date(Date.now() + daysAhead * 86400000);

  const where = {
    expiry_date: { [Op.not]: null, [Op.lte]: cutoff },
    total_quantity: { [Op.gt]: 0 },
  };
  if (warehouseId) where.warehouse_id = warehouseId;
  if (status) where.expiry_status = status;

  const stocks = await WarehouseStock.findAll({
    where,
    include: [
      {
        model: ItemProduct,
        as: "product",
        attributes: ["item_product_id", "item_name", "item_code", "selling_price"],
        include: [
          { model: ItemProductCategory, as: "category", attributes: ["item_product_category_name"] },
          { model: ItemPackType, as: "packType", attributes: ["item_pack_type_name"] },
        ],
      },
      { model: Warehouse, as: "warehouse", attributes: ["warehouse_id", "warehouse_name"] },
    ],
    order: [["expiry_date", "ASC"]],
  });

  return stocks.map((s) => {
    const daysLeft = Math.ceil((new Date(s.expiry_date) - now) / 86400000);
    return { ...s.toJSON(), days_left: daysLeft };
  });
};

export const getExpirySummary = async () => {
  const now = new Date();
  const counts = {};

  const statuses = ["expired", "last_chance", "critical", "urgent", "warning", "watch"];
  const cutoffs = { expired: 0, last_chance: 7, critical: 14, urgent: 30, warning: 60, watch: 90 };

  for (const status of statuses) {
    if (status === "expired") {
      counts[status] = await WarehouseStock.count({
        where: { expiry_date: { [Op.not]: null, [Op.lt]: now }, total_quantity: { [Op.gt]: 0 } },
      });
    } else {
      const days = cutoffs[status];
      const prev = statuses[statuses.indexOf(status) - 1];
      const prevDays = prev === "expired" ? 0 : cutoffs[prev];
      counts[status] = await WarehouseStock.count({
        where: {
          expiry_date: {
            [Op.not]: null,
            [Op.gt]: new Date(Date.now() + prevDays * 86400000),
            [Op.lte]: new Date(Date.now() + days * 86400000),
          },
          total_quantity: { [Op.gt]: 0 },
        },
      });
    }
  }

  return counts;
};

// ============================================================
// Update expiry statuses (nightly cron)
// ============================================================
export const updateExpiryStatuses = async () => {
  const now = new Date();
  const rules = await ExpiryDiscountRule.findAll({
    where: { is_active: true },
    order: [["days_before", "ASC"]],
  });

  const stocks = await WarehouseStock.findAll({
    where: { expiry_date: { [Op.not]: null } },
    attributes: ["stock_id", "expiry_date", "expiry_status"],
  });

  let changed = 0;
  for (const stock of stocks) {
    const daysLeft = Math.ceil((new Date(stock.expiry_date) - now) / 86400000);
    let newStatus = "ok";

    if (daysLeft <= 0) {
      newStatus = "expired";
    } else {
      for (const rule of rules) {
        if (daysLeft <= rule.days_before) {
          newStatus = rule.rule_name.toLowerCase().replace(/ /g, "_");
        }
      }
    }

    if (newStatus !== stock.expiry_status) {
      await stock.update({ expiry_status: newStatus });
      changed++;
    }
  }

  return { changed, total: stocks.length };
};

// ============================================================
// Auto-create expiry promotions (nightly cron)
// ============================================================
export const autoCreateExpiryPromotions = async (userId = null) => {
  const rules = await ExpiryDiscountRule.findAll({
    where: { auto_apply: true, is_active: true, discount_value: { [Op.gt]: 0 } },
    order: [["days_before", "ASC"]],
  });

  const expiring = await getExpiringProducts({ daysAhead: 60 });
  const created = [];

  for (const stock of expiring) {
    for (const rule of rules) {
      if (stock.days_left <= rule.days_before) {
        const exists = await Promotion.findOne({
          where: { promo_source: "expiry_auto", expiry_rule_id: rule.rule_id },
          include: [{
            model: PromotionItem,
            as: "items",
            where: { item_product_id: stock.product.item_product_id },
            required: true,
          }],
        });

        if (!exists) {
          const promo = await promoRepo.createPromotion({
            promo_name: `[Auto] ${stock.product.item_name} - ${rule.rule_name}`,
            promo_type: rule.discount_type === "percent" ? "percent" : "fixed",
            discount_value: rule.discount_value,
            start_date: new Date(),
            end_date: new Date(stock.expiry_date),
            is_active: true,
            apply_to: "product",
            promo_source: "expiry_auto",
            expiry_rule_id: rule.rule_id,
            priority: 10 + Math.max(0, 90 - stock.days_left),
            items: [{ item_product_id: stock.product.item_product_id }],
          }, userId);

          await ExpiryActionLog.create({
            item_product_id: stock.product.item_product_id,
            batch_number: stock.batch_number,
            warehouse_id: stock.warehouse_id,
            expiry_date: stock.expiry_date,
            action_type: "promo_created",
            new_status: rule.rule_name,
            promo_id: promo.promo_id,
            performed_by: userId,
          });

          created.push({ product: stock.product.item_name, promo_id: promo.promo_id });
        }
        break;
      }
    }
  }

  return created;
};

// ============================================================
// Write-off expired stock
// ============================================================
export const writeOffStock = async ({ stockId, productId, warehouseId, quantity, reason, userId }) => {
  const t = await sequelize.transaction();
  try {
    const stock = await WarehouseStock.findByPk(stockId);
    if (!stock) throw new Error("ບໍ່ພົບສະຕັອກ");

    await stock.decrement("total_quantity", { by: quantity, transaction: t });

    await StockMovement.create({
      product_id: productId,
      warehouse_id: warehouseId,
      movement_type: "expired-out",
      quantity_change: -quantity,
      reference_type: "expiry_write_off",
      notes: reason || "Write-off expired stock",
      performed_by: userId,
    }, { transaction: t });

    await ExpiryActionLog.create({
      item_product_id: productId,
      warehouse_id: warehouseId,
      expiry_date: stock.expiry_date,
      action_type: "write_off",
      quantity,
      notes: reason,
      performed_by: userId,
    }, { transaction: t });

    await t.commit();
  } catch (e) {
    await t.rollback();
    throw e;
  }
};

// ============================================================
// Expiry action log
// ============================================================
export const getExpiryLog = async ({ productId, warehouseId, page = 1, limit = 20 } = {}) => {
  const where = {};
  if (productId) where.item_product_id = productId;
  if (warehouseId) where.warehouse_id = warehouseId;

  const offset = (page - 1) * limit;
  const { count, rows } = await ExpiryActionLog.findAndCountAll({
    where,
    include: [{ model: ItemProduct, as: "product", attributes: ["item_name", "item_code"] }],
    order: [["created_at", "DESC"]],
    limit,
    offset,
  });

  return {
    data: rows,
    pagination: { totalItems: count, totalPages: Math.ceil(count / limit), currentPage: page, limit },
  };
};
