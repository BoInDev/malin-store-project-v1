import { Op } from "sequelize";
import sequelize from "../config/db.config.js";
import { Promotion, PromotionItem, ItemProduct, ItemProductCategory } from "../models/index.js";

const promoInclude = [
  {
    model: PromotionItem,
    as: "items",
    include: [
      { model: ItemProduct, as: "product", attributes: ["item_product_id", "item_name", "item_code"] },
      { model: ItemProductCategory, as: "category", attributes: ["item_product_category_id", "item_product_category_name"] },
    ],
  },
];

export const getPromotionById = async (id) => {
  return Promotion.findByPk(id, { include: promoInclude });
};

export const getPromotions = async ({ page = 1, limit = 20, filter, promo_source } = {}) => {
  const where = {};
  const now = new Date();

  if (filter === "active") {
    where.is_active = true;
    where.start_date = { [Op.lte]: now };
    where.end_date = { [Op.gte]: now };
  } else if (filter === "expired") {
    where.end_date = { [Op.lt]: now };
  } else if (filter === "manual") {
    where.promo_source = "manual";
  } else if (filter === "expiry_auto") {
    where.promo_source = "expiry_auto";
  }

  if (promo_source) where.promo_source = promo_source;

  const offset = (page - 1) * limit;
  const { count, rows } = await Promotion.findAndCountAll({
    where,
    include: promoInclude,
    order: [["promo_id", "DESC"]],
    limit,
    offset,
    distinct: true,
  });

  return {
    data: rows,
    pagination: {
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      limit,
    },
  };
};

export const getStats = async () => {
  const now = new Date();
  const in7Days = new Date(Date.now() + 7 * 86400000);

  const [active, ending_soon, expiry_auto, expired] = await Promise.all([
    Promotion.count({ where: { is_active: true, start_date: { [Op.lte]: now }, end_date: { [Op.gte]: now } } }),
    Promotion.count({ where: { is_active: true, end_date: { [Op.between]: [now, in7Days] } } }),
    Promotion.count({ where: { promo_source: "expiry_auto" } }),
    Promotion.count({ where: { end_date: { [Op.lt]: now } } }),
  ]);

  return { active, ending_soon, expiry_auto, expired };
};

export const getActivePromotionsNow = async (branchId = null) => {
  const now = new Date();
  const where = {
    is_active: true,
    start_date: { [Op.lte]: now },
    end_date: { [Op.gte]: now },
  };
  if (branchId) where[Op.or] = [{ branch_id: null }, { branch_id: branchId }];

  return Promotion.findAll({ where, include: promoInclude, order: [["priority", "DESC"]] });
};

const sanitizePromo = (data) => {
  const nullIfEmpty = (v) => (v === "" || v === undefined ? null : v);
  return {
    ...data,
    max_discount:  nullIfEmpty(data.max_discount),
    usage_limit:   nullIfEmpty(data.usage_limit),
    buy_qty:       nullIfEmpty(data.buy_qty),
    get_qty:       nullIfEmpty(data.get_qty),
    min_qty:       nullIfEmpty(data.min_qty),
    min_amount:    nullIfEmpty(data.min_amount),
    discount_value: nullIfEmpty(data.discount_value),
  };
};

export const createPromotion = async (data, userId) => {
  const t = await sequelize.transaction();
  try {
    const promo = await Promotion.create(
      { ...sanitizePromo(data), created_by: userId, items: undefined },
      { transaction: t }
    );

    if (data.items?.length) {
      await PromotionItem.bulkCreate(
        data.items.map((i) => ({ promo_id: promo.promo_id, ...i })),
        { transaction: t }
      );
    }

    await t.commit();
    return getPromotionById(promo.promo_id);
  } catch (e) {
    await t.rollback();
    throw e;
  }
};

export const updatePromotion = async (id, data, userId) => {
  const t = await sequelize.transaction();
  try {
    await Promotion.update(
      { ...sanitizePromo(data), items: undefined },
      { where: { promo_id: id }, transaction: t }
    );

    if (data.apply_to !== "all" && data.items !== undefined) {
      await PromotionItem.destroy({ where: { promo_id: id }, transaction: t });
      if (data.items.length) {
        await PromotionItem.bulkCreate(
          data.items.map((i) => ({ promo_id: id, ...i })),
          { transaction: t }
        );
      }
    } else if (data.apply_to === "all") {
      await PromotionItem.destroy({ where: { promo_id: id }, transaction: t });
    }

    await t.commit();
    return getPromotionById(id);
  } catch (e) {
    await t.rollback();
    throw e;
  }
};

export const togglePromotion = async (id) => {
  const promo = await Promotion.findByPk(id);
  if (!promo) throw new Error("ບໍ່ພົບໂປຣໂມຊັ່ນ");
  await promo.update({ is_active: !promo.is_active });
  return promo;
};

export const deletePromotion = async (id) => {
  return Promotion.destroy({ where: { promo_id: id } });
};

export const incrementUsage = async (promoId) => {
  await Promotion.increment("usage_count", { where: { promo_id: promoId } });
};
