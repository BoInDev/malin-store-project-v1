import { Op } from "sequelize";
import db from "../models/index.js";
import { logMovement } from "./stockMovement.repository.js";

const { StockTake, StockTakeDetail, Warehouse, Branch, Employee, ItemProduct, WarehouseStock } = db;

const detailInclude = [
  { model: ItemProduct, as: "product", attributes: ["item_product_id","item_name","item_code"] },
  { model: Employee,    as: "counter", attributes: ["employee_id","first_name","last_name"], required: false },
];
const fullInclude = [
  { model: Warehouse, as: "warehouse" },
  { model: Branch,    as: "branch",   required: false },
  { model: Employee,  as: "creator",  attributes: ["employee_id","first_name","last_name"] },
  { model: Employee,  as: "completer",attributes: ["employee_id","first_name","last_name"], required: false },
  { model: Employee,  as: "adjuster", attributes: ["employee_id","first_name","last_name"], required: false },
  { model: StockTakeDetail, as: "details", include: detailInclude },
];

// ============================================================
// Generate take number
// ============================================================
const generateNumber = async (t) => {
  const year = new Date().getFullYear();
  const last = await StockTake.findOne({ order: [["stock_take_id","DESC"]], transaction: t, lock: true });
  const seq  = last ? last.stock_take_id + 1 : 1;
  return `ST-${year}-${String(seq).padStart(4,"0")}`;
};

// ============================================================
// List
// ============================================================
export const findAllPaginated = async ({ limit, offset, warehouse_id, status, date_from, date_to } = {}) => {
  const where = {};
  if (warehouse_id) where.warehouse_id = warehouse_id;
  if (status)       where.status = status;
  if (date_from || date_to) {
    where.take_date = {};
    if (date_from) where.take_date[Op.gte] = date_from;
    if (date_to)   where.take_date[Op.lte] = date_to;
  }
  return StockTake.findAndCountAll({
    where, limit, offset,
    include: [
      { model: Warehouse, as: "warehouse" },
      { model: Employee,  as: "creator", attributes: ["employee_id","first_name","last_name"] },
    ],
    order: [["stock_take_id","DESC"]],
    distinct: true,
  });
};

export const findById = async (id) => StockTake.findByPk(id, { include: fullInclude });

// ============================================================
// Create — snapshot current stock
// ============================================================
export const createStockTake = async ({ warehouse_id, branch_id, take_date, notes }, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const take_number = await generateNumber(t);
    const stocks = await WarehouseStock.findAll({
      where: { warehouse_id, total_quantity: { [Op.gt]: 0 } },
      include: [{ model: ItemProduct, as: "product", attributes: ["item_product_id","item_name"] }],
      transaction: t,
    });

    const take = await StockTake.create({
      take_number, warehouse_id, branch_id,
      take_date: take_date || new Date().toISOString().split("T")[0],
      status: "counting",
      total_items: stocks.length,
      notes, created_by: userId,
    }, { transaction: t });

    if (stocks.length > 0) {
      await StockTakeDetail.bulkCreate(
        stocks.map((s) => ({
          stock_take_id:   take.stock_take_id,
          item_product_id: s.product_id,
          system_quantity: parseFloat(s.total_quantity),
          actual_quantity: null,
          variance:        null,
        })),
        { transaction: t }
      );
    }

    await t.commit();
    return findById(take.stock_take_id);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================================
// Update a single count entry
// ============================================================
export const updateCount = async (takeId, detailId, actualQty, userId) => {
  const detail = await StockTakeDetail.findByPk(detailId);
  if (!detail || detail.stock_take_id !== parseInt(takeId))
    throw Object.assign(new Error("ບໍ່ພົບລາຍການ"), { statusCode: 404 });

  const variance = parseFloat(actualQty) - parseFloat(detail.system_quantity || 0);
  await StockTakeDetail.update({
    actual_quantity: actualQty,
    variance,
    variance_value: variance * parseFloat(detail.unit_cost || 0),
    counted_by: userId,
    counted_at: new Date(),
  }, { where: { detail_id: detailId } });

  return StockTakeDetail.findByPk(detailId, { include: detailInclude });
};

// ============================================================
// Complete counting
// ============================================================
export const completeStockTake = async (takeId, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const take = await StockTake.findByPk(takeId, {
      include: [{ model: StockTakeDetail, as: "details" }],
      transaction: t,
    });
    if (!take) throw Object.assign(new Error("ບໍ່ພົບ Stock Take"), { statusCode: 404 });

    const counted   = take.details.filter((d) => d.actual_quantity !== null);
    const matched   = counted.filter((d) => parseFloat(d.variance || 0) === 0).length;
    const mismatched= counted.filter((d) => parseFloat(d.variance || 0) !== 0).length;
    const total_var = counted.reduce((s, d) => s + parseFloat(d.variance_value || 0), 0);

    await StockTake.update({
      status: "completed",
      matched_items:    matched,
      mismatched_items: mismatched,
      total_variance:   total_var,
      completed_by:     userId,
      completed_at:     new Date(),
    }, { where: { stock_take_id: takeId }, transaction: t });

    await t.commit();
    return findById(takeId);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================================
// Apply adjustments — update WarehouseStock + log movements
// ============================================================
export const applyAdjustments = async (takeId, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const take = await StockTake.findByPk(takeId, {
      include: [{ model: StockTakeDetail, as: "details" }],
      transaction: t,
    });
    if (!take) throw Object.assign(new Error("ບໍ່ພົບ Stock Take"), { statusCode: 404 });
    if (take.status !== "completed")
      throw Object.assign(new Error("ຕ້ອງ complete ກ່ອນ apply"), { statusCode: 400 });

    for (const detail of take.details) {
      if (detail.actual_quantity === null) continue;
      const actual   = parseFloat(detail.actual_quantity);
      const variance = parseFloat(detail.variance || 0);
      if (variance === 0) continue;

      let stock = await WarehouseStock.findOne({
        where: { warehouse_id: take.warehouse_id, product_id: detail.item_product_id },
        transaction: t, lock: true,
      });
      const before = stock ? parseFloat(stock.total_quantity) : 0;

      if (stock) {
        await WarehouseStock.update(
          { total_quantity: actual },
          { where: { stock_id: stock.stock_id }, transaction: t }
        );
      } else if (actual > 0) {
        await WarehouseStock.create(
          { warehouse_id: take.warehouse_id, product_id: detail.item_product_id, total_quantity: actual },
          { transaction: t }
        );
      }

      const mvType = variance > 0 ? "adjustment-in" : "adjustment-out";
      await logMovement({
        itemProductId:   detail.item_product_id,
        movementType:    mvType,
        quantity:        Math.abs(variance),
        fromWarehouseId: take.warehouse_id,
        referenceType:   "stock_take",
        referenceId:     takeId,
        referenceNumber: take.take_number,
        balanceBefore:   before,
        balanceAfter:    actual,
        performedBy:     userId,
        notes:           `Stock take adjustment ${take.take_number}`,
      }, t);
    }

    await StockTake.update({
      status: "adjusted", adjusted_by: userId, adjusted_at: new Date(),
    }, { where: { stock_take_id: takeId }, transaction: t });

    await t.commit();
    return findById(takeId);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};
