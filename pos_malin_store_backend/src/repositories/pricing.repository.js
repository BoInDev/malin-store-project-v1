import { Op } from "sequelize";
import sequelize from "../config/db.config.js";
import {
  ItemProduct,
  ProductsSalePrice,
  CustomerGroup,
  CustomerGroupPrice,
  QuantityPrice,
  PriceHistory,
  Branch,
  PurchaseDetail,
} from "../models/index.js";

// ============================================================
// Base Sale Prices (ProductsSalePrice)
// ============================================================
export const getSalePrices = async (productId) => {
  return ProductsSalePrice.findAll({
    where: { product_id: productId },
    include: [{ model: Branch, as: "branch", attributes: ["branch_id", "branch_name"] }],
    order: [["price_id", "ASC"]],
  });
};

export const upsertSalePrice = async ({ product_id, branch_id, selling_price, discount_price, created_by }) => {
  const existing = await ProductsSalePrice.findOne({
    where: { product_id, branch_id },
  });

  if (existing) {
    const oldPrice = parseFloat(existing.selling_price);
    await existing.update({ selling_price, discount_price: discount_price || 0 });

    if (oldPrice !== parseFloat(selling_price)) {
      await PriceHistory.create({
        item_product_id: product_id,
        price_type: "base",
        old_price: oldPrice,
        new_price: parseFloat(selling_price),
        change_reason: "Manual update",
        changed_by: created_by,
      });
    }
    return existing;
  }

  const created = await ProductsSalePrice.create({ product_id, branch_id, selling_price, discount_price: discount_price || 0, created_by });
  await PriceHistory.create({
    item_product_id: product_id,
    price_type: "base",
    old_price: 0,
    new_price: parseFloat(selling_price),
    change_reason: "Initial price set",
    changed_by: created_by,
  });
  return created;
};

export const deleteSalePrice = async (priceId) => {
  return ProductsSalePrice.destroy({ where: { price_id: priceId } });
};

// ============================================================
// Customer Groups
// ============================================================
export const getCustomerGroups = async () => {
  return CustomerGroup.findAll({ order: [["group_id", "ASC"]] });
};

export const createCustomerGroup = async (data) => {
  return CustomerGroup.create(data);
};

export const updateCustomerGroup = async (id, data) => {
  await CustomerGroup.update(data, { where: { group_id: id } });
  return CustomerGroup.findByPk(id);
};

export const deleteCustomerGroup = async (id) => {
  return CustomerGroup.destroy({ where: { group_id: id } });
};

// ============================================================
// Customer Group Prices
// ============================================================
export const getGroupPrices = async (productId) => {
  return CustomerGroupPrice.findAll({
    where: { item_product_id: productId },
    include: [{ model: CustomerGroup, as: "group" }],
    order: [["group_id", "ASC"]],
  });
};

export const bulkSaveGroupPrices = async (productId, prices, userId) => {
  const t = await sequelize.transaction();
  try {
    for (const p of prices) {
      const existing = await CustomerGroupPrice.findOne({
        where: { item_product_id: productId, group_id: p.group_id },
        transaction: t,
      });
      if (existing) {
        const oldPrice = parseFloat(existing.selling_price);
        await existing.update(
          { selling_price: p.selling_price, is_active: true, updated_at: new Date() },
          { transaction: t }
        );
        if (oldPrice !== parseFloat(p.selling_price)) {
          await PriceHistory.create({
            item_product_id: productId,
            price_type: `group_${p.group_id}`,
            old_price: oldPrice,
            new_price: parseFloat(p.selling_price),
            change_reason: "Manual update",
            changed_by: userId,
          }, { transaction: t });
        }
      } else {
        await CustomerGroupPrice.create(
          { item_product_id: productId, group_id: p.group_id, selling_price: p.selling_price, created_by: userId },
          { transaction: t }
        );
        await PriceHistory.create({
          item_product_id: productId,
          price_type: `group_${p.group_id}`,
          old_price: 0,
          new_price: parseFloat(p.selling_price),
          change_reason: "Initial set",
          changed_by: userId,
        }, { transaction: t });
      }
    }
    await t.commit();
  } catch (e) {
    await t.rollback();
    throw e;
  }
};

// ============================================================
// Quantity Break Prices
// ============================================================
export const getQuantityPrices = async (productId) => {
  return QuantityPrice.findAll({
    where: { item_product_id: productId },
    order: [["min_qty", "ASC"]],
  });
};

export const saveQuantityPrices = async (productId, prices, userId) => {
  const t = await sequelize.transaction();
  try {
    await QuantityPrice.destroy({ where: { item_product_id: productId }, transaction: t });
    if (prices.length > 0) {
      await QuantityPrice.bulkCreate(
        prices.map((p) => ({ ...p, item_product_id: productId, created_by: userId })),
        { transaction: t }
      );
    }
    await t.commit();
  } catch (e) {
    await t.rollback();
    throw e;
  }
};

// ============================================================
// Last Purchase Cost
// ============================================================
export const getLastUnitCost = async (productId) => {
  const detail = await PurchaseDetail.findOne({
    where: { item_product_id: productId },
    order: [["purchase_detail_id", "DESC"]],
    attributes: ["unit_cost"],
  });
  return detail ? parseFloat(detail.unit_cost) : null;
};

// ============================================================
// Price History
// ============================================================
export const getPriceHistory = async (productId, { page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;
  const { count, rows } = await PriceHistory.findAndCountAll({
    where: { item_product_id: productId },
    order: [["changed_at", "DESC"]],
    limit,
    offset,
  });
  return { data: rows, total: count };
};
