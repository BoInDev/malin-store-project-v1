import { Op } from "sequelize";
import {
  ItemProduct,
  ProductsSalePrice,
  CustomerGroupPrice,
  QuantityPrice,
  Promotion,
  PromotionItem,
  WarehouseStock,
  ExpiryDiscountRule,
  Customer,
} from "../models/index.js";

// ============================================================
// ⭐ Main: ດຶງລາຄາ + discount ທັງໝົດ (ໃຊ້ໃນ POS)
// ============================================================
export const getProductPrice = async ({
  productId,
  quantity = 1,
  customerId = null,
  branchId = null,
  warehouseId = null,
  date = new Date(),
}) => {
  const [basePrice, groupPrice, qtyPrice, promotion, expiryInfo] = await Promise.all([
    getBasePrice(productId, branchId),
    customerId ? getCustomerGroupPrice(productId, customerId) : Promise.resolve(null),
    getQuantityBreakPrice(productId, quantity),
    getActivePromotion(productId, quantity, branchId, date),
    warehouseId ? getExpiryDiscount(productId, warehouseId, date) : Promise.resolve(null),
  ]);

  if (!basePrice && basePrice !== 0) {
    return {
      base_price: 0, reference_price: 0, unit_price: 0,
      discount_amount: 0, total_price: 0,
      price_source: "none", discount_source: null,
      promotion: null, expiry: null,
    };
  }

  let referencePrice = basePrice;
  let priceSource = "base";

  if (qtyPrice !== null && qtyPrice < referencePrice) {
    referencePrice = qtyPrice;
    priceSource = "quantity";
  }
  if (groupPrice !== null && groupPrice < referencePrice) {
    referencePrice = groupPrice;
    priceSource = "group";
  }

  let bestDiscount = 0;
  let discountSource = null;
  let promoApplied = null;

  if (promotion) {
    const pd = calculatePromoDiscount(referencePrice, quantity, promotion);
    if (pd > bestDiscount) {
      bestDiscount = pd;
      discountSource = "promotion";
      promoApplied = promotion;
    }
  }

  if (expiryInfo && expiryInfo.discount_amount > bestDiscount) {
    bestDiscount = expiryInfo.discount_amount;
    discountSource = "expiry";
    promoApplied = null;
  }

  const finalUnitPrice = Math.max(0, referencePrice - bestDiscount);

  return {
    base_price: basePrice,
    reference_price: referencePrice,
    unit_price: finalUnitPrice,
    discount_amount: bestDiscount,
    total_price: finalUnitPrice * quantity,
    price_source: priceSource,
    discount_source: discountSource,
    promotion: promoApplied ? {
      promo_id: promoApplied.promo_id,
      promo_name: promoApplied.promo_name,
      promo_type: promoApplied.promo_type,
      discount_value: promoApplied.discount_value,
    } : null,
    expiry: expiryInfo ? {
      days_left: expiryInfo.days_left,
      expiry_date: expiryInfo.expiry_date,
      status: expiryInfo.status,
      status_label: expiryInfo.status_label,
      status_color: expiryInfo.status_color,
      discount_percent: expiryInfo.discount_percent,
    } : null,
  };
};

// ============================================================
// Base price: ດຶງຈາກ ProductsSalePrice (branch-specific → global → selling_price)
// ============================================================
const getBasePrice = async (productId, branchId) => {
  if (branchId) {
    const row = await ProductsSalePrice.findOne({
      where: { product_id: productId, branch_id: branchId },
    });
    if (row) return parseFloat(row.selling_price);
  }
  const global = await ProductsSalePrice.findOne({ where: { product_id: productId } });
  if (global) return parseFloat(global.selling_price);

  const product = await ItemProduct.findByPk(productId, { attributes: ["selling_price"] });
  return product ? parseFloat(product.selling_price || 0) : 0;
};

// ============================================================
// Customer group price
// ============================================================
const getCustomerGroupPrice = async (productId, customerId) => {
  const customer = await Customer.findByPk(customerId, { attributes: ["group_id"] });
  if (!customer?.group_id) return null;

  const row = await CustomerGroupPrice.findOne({
    where: { item_product_id: productId, group_id: customer.group_id, is_active: true },
  });
  return row ? parseFloat(row.selling_price) : null;
};

// ============================================================
// Quantity break price
// ============================================================
const getQuantityBreakPrice = async (productId, quantity) => {
  const rule = await QuantityPrice.findOne({
    where: {
      item_product_id: productId,
      min_qty: { [Op.lte]: quantity },
      [Op.or]: [{ max_qty: null }, { max_qty: { [Op.gte]: quantity } }],
      is_active: true,
    },
    order: [["min_qty", "DESC"]],
  });
  return rule ? parseFloat(rule.selling_price) : null;
};

// ============================================================
// Active promotion (highest priority)
// ============================================================
const getActivePromotion = async (productId, qty, branchId, date) => {
  const promotions = await Promotion.findAll({
    where: {
      is_active: true,
      start_date: { [Op.lte]: date },
      end_date: { [Op.gte]: date },
      [Op.or]: [{ branch_id: null }, ...(branchId ? [{ branch_id: branchId }] : [])],
      min_qty: { [Op.lte]: qty },
      [Op.or]: [{ usage_limit: null }, { usage_limit: { [Op.gt]: { [Op.col]: "usage_count" } } }],
    },
    include: [{ model: PromotionItem, as: "items" }],
    order: [["priority", "DESC"]],
  });

  for (const promo of promotions) {
    if (promo.apply_to === "all") return promo;
    if (promo.apply_to === "product") {
      if (promo.items.some((i) => i.item_product_id === productId)) return promo;
    }
    if (promo.apply_to === "category") {
      const product = await ItemProduct.findByPk(productId, {
        attributes: ["item_product_category_id"],
      });
      if (promo.items.some((i) => i.item_product_category_id === product?.item_product_category_id))
        return promo;
    }
  }
  return null;
};

// ============================================================
// Calculate promo discount (per unit)
// ============================================================
export const calculatePromoDiscount = (price, qty, promo) => {
  let discount = 0;
  if (promo.promo_type === "percent") {
    discount = price * (parseFloat(promo.discount_value) / 100);
  } else if (promo.promo_type === "fixed") {
    discount = parseFloat(promo.discount_value) / qty;
  } else if (promo.promo_type === "bogo" && promo.buy_qty && promo.get_qty) {
    const freeQty = Math.floor(qty / (promo.buy_qty + promo.get_qty)) * promo.get_qty;
    discount = freeQty > 0 ? (price * freeQty) / qty : 0;
  }
  if (promo.max_discount) {
    discount = Math.min(discount, parseFloat(promo.max_discount) / qty);
  }
  return discount;
};

// ============================================================
// Expiry discount from nearest-expiry batch
// ============================================================
const getExpiryDiscount = async (productId, warehouseId, date) => {
  const stock = await WarehouseStock.findOne({
    where: {
      product_id: productId,
      warehouse_id: warehouseId,
      expiry_date: { [Op.not]: null },
      total_quantity: { [Op.gt]: 0 },
    },
    order: [["expiry_date", "ASC"]],
  });

  if (!stock?.expiry_date) return null;

  const daysLeft = Math.ceil(
    (new Date(stock.expiry_date) - new Date(date)) / 86400000
  );

  if (daysLeft <= 0) {
    return { days_left: 0, expiry_date: stock.expiry_date, status: "expired", status_color: "#6B7280", discount_percent: 0, discount_amount: 0, can_sell: false };
  }

  const rule = await ExpiryDiscountRule.findOne({
    where: { days_before: { [Op.gte]: daysLeft }, is_active: true },
    order: [["days_before", "ASC"]],
  });

  if (!rule || parseFloat(rule.discount_value) === 0) {
    return { days_left: daysLeft, expiry_date: stock.expiry_date, status: daysLeft <= 90 ? "watch" : "ok", status_color: "#6B7280", discount_percent: 0, discount_amount: 0, can_sell: true };
  }

  const batchCost = parseFloat(stock.batch_cost || 0);
  const discountAmount = rule.discount_type === "percent"
    ? batchCost * (parseFloat(rule.discount_value) / 100)
    : parseFloat(rule.discount_value);

  return {
    days_left: daysLeft,
    expiry_date: stock.expiry_date,
    batch_number: stock.batch_number,
    status: rule.rule_name.toLowerCase().replace(/ /g, "_"),
    status_label: rule.status_label,
    status_color: rule.status_color,
    discount_percent: parseFloat(rule.discount_value),
    discount_amount: discountAmount,
    can_sell: true,
  };
};
