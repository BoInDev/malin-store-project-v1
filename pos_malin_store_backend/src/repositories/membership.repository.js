import { Op } from "sequelize";
import sequelize from "../config/db.config.js";
import {
  Customer,
  MembershipTier,
  PointsTransaction,
  Settings,
} from "../models/index.js";

// ================================================================
// ດຶງ settings ສຳລັບ points
// ================================================================
export const getPointsSettings = async () => {
  const s = await Settings.findByPk(1);
  return {
    enabled:      s?.points_enabled      ?? 1,
    earn_per:     s?.points_earn_per     ?? 10000,
    redeem_per:   s?.points_redeem_per   ?? 100,
    redeem_value: s?.points_redeem_value ?? 10000,
  };
};

// ================================================================
// ດຶງ tier ທັງໝົດ (sorted)
// ================================================================
export const getAllTiers = async () => {
  return MembershipTier.findAll({ order: [["sort_order", "ASC"]] });
};

// ================================================================
// ຄຳນວນ tier ຈາກ total_spent_12m
// ================================================================
export const calcTier = async (spent12m) => {
  const spent = parseFloat(spent12m || 0);
  const tiers = await MembershipTier.findAll({ order: [["min_spent", "DESC"]] });
  for (const tier of tiers) {
    if (spent >= parseFloat(tier.min_spent)) {
      return tier;
    }
  }
  return tiers[tiers.length - 1]; // Bronze fallback
};

// ================================================================
// ຄຳນວນ points ທີ່ຈະໄດ້ຮັບ
// points = floor(amount / earn_per) * multiplier
// ================================================================
export const calcPointsEarned = async (amount, customerId) => {
  const settings = await getPointsSettings();
  if (!settings.enabled) return 0;

  const customer = await Customer.findByPk(customerId, {
    include: [{ model: MembershipTier, as: "tier" }],
  });
  const multiplier = parseFloat(customer?.tier?.earn_multiplier || 1);
  return Math.floor((parseFloat(amount) / settings.earn_per) * multiplier);
};

// ================================================================
// ຄຳນວນ discount ຈາກ points redeem
// discount = (points / redeem_per) * redeem_value
// ================================================================
export const calcRedeemDiscount = async (points) => {
  const settings = await getPointsSettings();
  return Math.floor(points / settings.redeem_per) * settings.redeem_value;
};

// ================================================================
// Earn points ຫຼັງຂາຍສຳເລັດ (ໃຊ້ໃນ transaction ທີ່ caller ສ້າງ)
// ================================================================
export const earnPoints = async (customerId, amount, saleId, t) => {
  const settings = await getPointsSettings();
  if (!settings.enabled) return { pointsEarned: 0, newBalance: 0 };

  const customer = await Customer.findByPk(customerId, {
    include: [{ model: MembershipTier, as: "tier" }],
    transaction: t,
    lock: true,
  });
  if (!customer) return { pointsEarned: 0, newBalance: 0 };

  const multiplier = parseFloat(customer?.tier?.earn_multiplier || 1);
  const pointsEarned = Math.floor((parseFloat(amount) / settings.earn_per) * multiplier);

  if (pointsEarned <= 0) return { pointsEarned: 0, newBalance: customer.points };

  const newBalance         = customer.points + pointsEarned;
  const newTotalEarned     = customer.total_earned_points + pointsEarned;
  const newTotalSpent      = parseFloat(customer.total_spent) + parseFloat(amount);
  const newTotalSpent12m   = parseFloat(customer.total_spent_12m) + parseFloat(amount);

  // ຄຳນວນ tier ໃໝ່ຈາກ total_spent_12m
  const newTier = await calcTier(newTotalSpent12m);

  await customer.update({
    points:               newBalance,
    total_earned_points:  newTotalEarned,
    total_spent:          newTotalSpent,
    total_spent_12m:      newTotalSpent12m,
    tier_id:              newTier.tier_id,
  }, { transaction: t });

  await PointsTransaction.create({
    customer_id:    customerId,
    txn_type:       "earn",
    points:         pointsEarned,
    balance_after:  newBalance,
    reference_type: "sale",
    reference_id:   saleId,
    note:           `ຊື້ ${parseFloat(amount).toLocaleString()} ກີບ × ${multiplier}`,
  }, { transaction: t });

  return {
    pointsEarned,
    newBalance,
    oldTierId:    customer.tier_id,
    newTierId:    newTier.tier_id,
    tierUpgraded: newTier.tier_id > customer.tier_id,
    newTier,
  };
};

// ================================================================
// Redeem points (ໃຊ້ໃນ POS checkout)
// ================================================================
export const redeemPoints = async (customerId, pointsToRedeem, saleId, t) => {
  const settings = await getPointsSettings();
  if (!settings.enabled) throw new Error("ລະບົບ Points ປິດຢູ່");

  const customer = await Customer.findByPk(customerId, {
    transaction: t, lock: true,
  });
  if (!customer) throw new Error("ບໍ່ພົບຂໍ້ມູນລູກຄ້າ");

  if (customer.points < pointsToRedeem) {
    throw new Error(`Points ບໍ່ພໍ: ມີ ${customer.points} ຕ້ອງການ ${pointsToRedeem}`);
  }

  // ຕ້ອງ redeem ເປັນ multiple ຂອງ redeem_per
  const units = Math.floor(pointsToRedeem / settings.redeem_per);
  const actualPoints = units * settings.redeem_per;
  const discountAmount = units * settings.redeem_value;

  const newBalance = customer.points - actualPoints;

  await customer.update({ points: newBalance }, { transaction: t });

  await PointsTransaction.create({
    customer_id:    customerId,
    txn_type:       "redeem",
    points:         -actualPoints,
    balance_after:  newBalance,
    reference_type: "sale",
    reference_id:   saleId,
    note:           `ໃຊ້ ${actualPoints} pts = ຫຼຸດ ${discountAmount.toLocaleString()} ກີບ`,
  }, { transaction: t });

  return { actualPoints, discountAmount, newBalance };
};

// ================================================================
// ດຶງ customer + tier ສຳລັບ POS search
// ================================================================
export const searchCustomers = async (query) => {
  const where = query
    ? {
        [Op.or]: [
          { phone_number: { [Op.like]: `%${query}%` } },
          { first_name:   { [Op.like]: `%${query}%` } },
          { last_name:    { [Op.like]: `%${query}%` } },
        ],
      }
    : {};

  return Customer.findAll({
    where,
    limit: 8,
    include: [{ model: MembershipTier, as: "tier" }],
    attributes: { exclude: ["password"] },
    order: [["first_name", "ASC"]],
  });
};

// ================================================================
// ປະຫວັດ points ຂອງ customer
// ================================================================
export const getPointsHistory = async (customerId, { page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;
  const { count, rows } = await PointsTransaction.findAndCountAll({
    where: { customer_id: customerId },
    order: [["created_at", "DESC"]],
    limit,
    offset,
  });
  return {
    data: rows,
    pagination: {
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
    },
  };
};

// ================================================================
// Cron: Recalculate total_spent_12m + tier ສຳລັບທຸກ customer
// ================================================================
export const recalcAllTiers = async () => {
  const { SaleItem } = (await import("../models/index.js")).default;
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 1);

  const customers = await Customer.findAll({ attributes: ["customer_id"] });

  let updated = 0;
  for (const c of customers) {
    const spent12m = await SaleItem.sum("grand_total_price", {
      where: {
        customer_id:       c.customer_id,
        payment_status_id: 1,
        add_date:          { [Op.gte]: cutoff },
      },
    }) || 0;

    const newTier = await calcTier(spent12m);
    await Customer.update(
      { total_spent_12m: spent12m, tier_id: newTier.tier_id },
      { where: { customer_id: c.customer_id } }
    );
    updated++;
  }
  return { updated };
};
