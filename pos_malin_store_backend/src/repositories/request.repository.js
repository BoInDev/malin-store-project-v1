import { Op } from "sequelize";
import { v4 as uuidv4 } from "uuid";
import db from "../models/index.js";
import { logMovement } from "./stockMovement.repository.js";
import { notifyNewRequest, notifyRequestStatusChange } from "../services/notification.service.js";
import { EVENTS } from "../sockets/events.js";

const {
  Request, RequestDetail, RequestItemCart,
  RequestType, RequestStatus,
  Warehouse, ItemProduct, ItemPackType, ItemProductCategory,
  Employee, Branch, WarehouseStock,
} = db;

// ============================================================
// Includes
// ============================================================
const productInclude = {
  model: ItemProduct, as: "product",
  include: [
    { model: ItemPackType, as: "packType" },
    { model: ItemProductCategory, as: "category" },
  ],
};

const detailInclude = [
  { model: Warehouse,    as: "warehouse" },
  productInclude,
  { model: ItemPackType, as: "packType" },
];

const fullInclude = [
  { model: RequestType,   as: "requestType" },
  { model: RequestStatus, as: "requestStatus" },
  { model: Warehouse,     as: "fromWarehouse", required: false },
  { model: Warehouse,     as: "toWarehouse",   required: false },
  { model: Branch,        as: "branch",        required: false },
  { model: Employee,      as: "creator",        attributes: ["employee_id", "first_name", "last_name"], required: false },
  { model: Employee,      as: "approver",       attributes: ["employee_id", "first_name", "last_name"], required: false },
  { model: Employee,      as: "rejecter",       attributes: ["employee_id", "first_name", "last_name"], required: false },
  { model: Employee,      as: "picker",         attributes: ["employee_id", "first_name", "last_name"], required: false },
  { model: Employee,      as: "receiver",       attributes: ["employee_id", "first_name", "last_name"], required: false },
  { model: RequestDetail, as: "details",        include: detailInclude },
];

// ============================================================
// Generate request number
// ============================================================
const generateNumber = async (t) => {
  const year = new Date().getFullYear();
  const last = await Request.findOne({
    order: [["request_id", "DESC"]],
    transaction: t, lock: true,
  });
  const seq = last ? last.request_id + 1 : 1;
  return `REQ-${year}-${String(seq).padStart(4, "0")}`;
};

// ============================================================
// CRUD
// ============================================================
export const findAllPaginated = async ({
  limit, offset, search,
  request_type_id, request_status_id, status, priority,
  from_warehouse_id, to_warehouse_id, date_from, date_to, request_by,
}) => {
  const where = {};
  if (search)             where.request_bill = { [Op.like]: `%${search}%` };
  if (request_type_id)    where.request_type_id = request_type_id;
  if (request_status_id)  where.request_status_id = request_status_id;
  if (status)             where.status = status;
  if (priority)           where.priority = priority;
  if (from_warehouse_id)  where.from_warehouse_id = from_warehouse_id;
  if (to_warehouse_id)    where.to_warehouse_id = to_warehouse_id;
  if (request_by)         where.request_by = request_by;
  if (date_from || date_to) {
    where.request_date = {};
    if (date_from) where.request_date[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to); end.setHours(23,59,59,999);
      where.request_date[Op.lte] = end;
    }
  }

  return Request.findAndCountAll({
    where, limit, offset,
    include: [
      { model: RequestType,   as: "requestType" },
      { model: RequestStatus, as: "requestStatus" },
      { model: Warehouse,     as: "fromWarehouse", required: false },
      { model: Warehouse,     as: "toWarehouse",   required: false },
      { model: Employee,      as: "creator", attributes: ["employee_id","first_name","last_name"], required: false },
    ],
    order: [["request_id", "DESC"]],
    distinct: true,
  });
};

export const findById = async (id) =>
  Request.findByPk(id, { include: fullInclude });

export const getStats = async () => {
  const counts = await Promise.all([
    Request.count({ where: { status: "pending" } }),
    Request.count({ where: { status: "approved" } }),
    Request.count({ where: { status: "picking" } }),
    Request.count({ where: { status: "ready" } }),
    Request.count({ where: { status: "completed" } }),
    Request.count({ where: { priority: "urgent", status: { [Op.notIn]: ["completed","cancelled","rejected"] } } }),
  ]);
  return {
    pending: counts[0], approved: counts[1], picking: counts[2],
    ready: counts[3], completed: counts[4], urgent: counts[5],
  };
};

// ============================================================
// Create request (normal)
// ============================================================
export const createRequest = async ({
  from_warehouse_id, to_warehouse_id, branch_id,
  request_type_id = 1, priority = "normal", reason, notes,
  items, // [{ item_product_id, item_pack_type_id, quantity_requested, notes }]
}, userId) => {
  // Soft hierarchy check: a shop should request stock from its parent or a
  // main warehouse. Only enforced when both warehouses carry hierarchy data,
  // so existing flows that don't set levels keep working.
  if (from_warehouse_id && to_warehouse_id) {
    const [fromWh, toWh] = await Promise.all([
      db.Warehouse.findByPk(from_warehouse_id),
      db.Warehouse.findByPk(to_warehouse_id),
    ]);
    if (!fromWh) throw { status: 400, message: "ບໍ່ພົບສາງຕົ້ນທາງ" };
    if (!toWh)   throw { status: 400, message: "ບໍ່ພົບສາງປາຍທາງ" };
    if (fromWh.warehouse_id === toWh.warehouse_id)
      throw { status: 400, message: "ສາງຕົ້ນທາງ ແລະ ປາຍທາງຕ້ອງຕ່າງກັນ" };

    // Enforce hierarchy when levels are set on both sides
    if (fromWh.warehouse_level && toWh.warehouse_level) {
      const allowed =
        fromWh.warehouse_level === "main" ||
        (toWh.parent_warehouse_id != null &&
          toWh.parent_warehouse_id === fromWh.warehouse_id);
      if (!allowed) {
        throw {
          status: 400,
          message: `ຄັງ "${toWh.warehouse_name}" ຕ້ອງເບີກຈາກ ຄັງແມ່ ຫຼື ຄັງໃຫຍ່ (main) ເທົ່ານັ້ນ`,
        };
      }
    }
  }

  const t = await db.sequelize.transaction();
  try {
    const request_bill = await generateNumber(t);
    const req = await Request.create({
      request_type_id,
      request_bill,
      request_number: request_bill,
      request_status_id: 1,
      request_by: userId,
      from_warehouse_id,
      to_warehouse_id,
      branch_id,
      priority,
      reason,
      notes,
      status: "pending",
    }, { transaction: t });

    await RequestDetail.bulkCreate(
      items.map((i) => ({
        request_id: req.request_id,
        item_product_id: i.item_product_id,
        item_pack_type_id: i.item_pack_type_id || 1,
        warehouse_id: from_warehouse_id,
        request_values: i.quantity_requested,
        base_request_values: i.quantity_requested,
        quantity_requested: i.quantity_requested,
        add_by: userId,
        notes: i.notes,
      })),
      { transaction: t }
    );

    await t.commit();
    const created = await findById(req.request_id);
    notifyNewRequest(created);
    return created;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================================
// Approve request
// ============================================================
export const approveRequest = async (requestId, userId, approvedItems = []) => {
  const t = await db.sequelize.transaction();
  try {
    const req = await Request.findByPk(requestId, { transaction: t, lock: true });
    if (!req) throw Object.assign(new Error("ບໍ່ພົບໃບເບີກ"), { statusCode: 404 });
    if (req.status !== "pending") throw Object.assign(new Error("ໃບເບີກນີ້ບໍ່ສາມາດອະນຸມັດໄດ້"), { statusCode: 400 });

    for (const ai of approvedItems) {
      const detail = await RequestDetail.findByPk(ai.detail_id, { transaction: t });
      if (!detail) continue;
      const qtyApproved = parseFloat(ai.quantity_approved);
      if (isNaN(qtyApproved) || qtyApproved <= 0)
        throw Object.assign(new Error(`ຈຳນວນ approved ຕ້ອງ > 0`), { statusCode: 400 });
      if (qtyApproved > parseFloat(detail.quantity_requested))
        throw Object.assign(new Error(`ຈຳນວນ approved (${qtyApproved}) ເກີນ requested (${detail.quantity_requested})`), { statusCode: 400 });
      await RequestDetail.update(
        { quantity_approved: qtyApproved },
        { where: { request_detail_id: ai.detail_id }, transaction: t }
      );
    }

    await Request.update({
      status: "approved",
      approved_by: userId,
      approved_at: new Date(),
      request_status_id: 2,
    }, { where: { request_id: requestId }, transaction: t });

    await t.commit();
    const approved = await findById(requestId);
    notifyRequestStatusChange(EVENTS.REQUEST_APPROVED, approved);
    return approved;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================================
// Reject request
// ============================================================
export const rejectRequest = async (requestId, userId, reason) => {
  const t = await db.sequelize.transaction();
  try {
    const req = await Request.findByPk(requestId, { transaction: t });
    if (!req) throw Object.assign(new Error("ບໍ່ພົບໃບເບີກ"), { statusCode: 404 });
    if (!["pending"].includes(req.status))
      throw Object.assign(new Error("ບໍ່ສາມາດປະຕິເສດສະຖານະນີ້ໄດ້"), { statusCode: 400 });

    await Request.update({
      status: "rejected", rejected_by: userId,
      rejected_at: new Date(), rejected_reason: reason,
      request_status_id: 3,
    }, { where: { request_id: requestId }, transaction: t });

    await t.commit();
    const rejected = await findById(requestId);
    notifyRequestStatusChange(EVENTS.REQUEST_REJECTED, rejected);
    return rejected;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================================
// Start picking
// ============================================================
export const startPicking = async (requestId, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const req = await Request.findByPk(requestId, { transaction: t });
    if (!req) throw Object.assign(new Error("ບໍ່ພົບໃບເບີກ"), { statusCode: 404 });
    if (req.status !== "approved")
      throw Object.assign(new Error("ໃບເບີກຕ້ອງ approved ກ່ອນ"), { statusCode: 400 });

    await Request.update({
      status: "picking", picked_by: userId,
      picked_at: new Date(), request_status_id: 4,
    }, { where: { request_id: requestId }, transaction: t });

    await t.commit();
    const picking = await findById(requestId);
    notifyRequestStatusChange(EVENTS.REQUEST_PICKING, picking);
    return picking;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================================
// Complete picking — ⭐ transfer stock
// ============================================================
export const completePicking = async (requestId, userId, pickedItems = []) => {
  const t = await db.sequelize.transaction();
  try {
    const req = await Request.findByPk(requestId, {
      include: [{ model: RequestDetail, as: "details" }],
      transaction: t, lock: true,
    });
    if (!req) throw Object.assign(new Error("ບໍ່ພົບໃບເບີກ"), { statusCode: 404 });
    if (req.status !== "picking")
      throw Object.assign(new Error("ໃບເບີກຕ້ອງຢູ່ໃນສະຖານະ picking"), { statusCode: 400 });
    if (!pickedItems || pickedItems.length === 0)
      throw Object.assign(new Error("ຕ້ອງລະບຸຈຳນວນສິນຄ້າທີ່ຈັດໄດ້ຢ່າງໜ້ອຍ 1 ລາຍການ"), { statusCode: 400 });
    const hasQty = pickedItems.some((pi) => parseFloat(pi.quantity_picked) > 0);
    if (!hasQty)
      throw Object.assign(new Error("ຈຳນວນທີ່ຈັດໄດ້ຕ້ອງ > 0 ຢ່າງໜ້ອຍ 1 ລາຍການ"), { statusCode: 400 });

    const fromWh = req.from_warehouse_id;
    const toWh   = req.to_warehouse_id;

    for (const pi of pickedItems) {
      const detail = req.details.find((d) => d.request_detail_id === pi.detail_id);
      if (!detail) continue;
      const qty = parseFloat(pi.quantity_picked);
      if (qty <= 0) continue;

      // Update picked quantity
      await RequestDetail.update(
        { quantity_picked: qty },
        { where: { request_detail_id: pi.detail_id }, transaction: t }
      );

      // Deduct from source warehouse
      if (fromWh) {
        const fromStock = await WarehouseStock.findOne({
          where: { warehouse_id: fromWh, product_id: detail.item_product_id },
          transaction: t, lock: true,
        });
        const available = fromStock ? parseFloat(fromStock.total_quantity) : 0;
        if (available < qty) {
          throw Object.assign(
            new Error(`ສິນຄ້າ ID ${detail.item_product_id} ສາງຕົ້ນທາງມີ ${available} ແຕ່ຕ້ອງການ ${qty}`),
            { statusCode: 400 }
          );
        }
        const before = available;
        const after  = before - qty;
        await WarehouseStock.update(
          { total_quantity: after },
          { where: { stock_id: fromStock.stock_id }, transaction: t }
        );
        await logMovement({
          itemProductId: detail.item_product_id,
          movementType:  "transfer-out",
          quantity:      qty,
          fromWarehouseId: fromWh,
          referenceType:  "request",
          referenceId:    requestId,
          referenceNumber: req.request_number || req.request_bill,
          balanceBefore:  before,
          balanceAfter:   after,
          performedBy:    userId,
        }, t);
      }

      // Add to destination warehouse
      if (toWh) {
        let toStock = await WarehouseStock.findOne({
          where: { warehouse_id: toWh, product_id: detail.item_product_id },
          transaction: t, lock: true,
        });
        const toBefore = toStock ? parseFloat(toStock.total_quantity) : 0;
        const toAfter  = toBefore + qty;
        if (toStock) {
          await WarehouseStock.update(
            { total_quantity: toAfter },
            { where: { stock_id: toStock.stock_id }, transaction: t }
          );
        } else {
          await WarehouseStock.create(
            { warehouse_id: toWh, product_id: detail.item_product_id, total_quantity: toAfter },
            { transaction: t }
          );
        }
        await logMovement({
          itemProductId: detail.item_product_id,
          movementType:  "transfer-in",
          quantity:      qty,
          toWarehouseId: toWh,
          referenceType:  "request",
          referenceId:    requestId,
          referenceNumber: req.request_number || req.request_bill,
          balanceBefore:  toBefore,
          balanceAfter:   toAfter,
          performedBy:    userId,
        }, t);
      }
    }

    await Request.update({
      status: "ready", request_status_id: 5,
    }, { where: { request_id: requestId }, transaction: t });

    await t.commit();
    const ready = await findById(requestId);
    notifyRequestStatusChange(EVENTS.REQUEST_READY, ready);
    return ready;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================================
// Receive at destination
// ============================================================
export const receiveRequest = async (requestId, userId, notes) => {
  const t = await db.sequelize.transaction();
  try {
    const req = await Request.findByPk(requestId, { transaction: t });
    if (!req) throw Object.assign(new Error("ບໍ່ພົບໃບເບີກ"), { statusCode: 404 });
    if (req.status !== "ready")
      throw Object.assign(new Error("ໃບເບີກຕ້ອງ ready ກ່ອນ"), { statusCode: 400 });

    await Request.update({
      status: "completed", received_by: userId,
      received_at: new Date(), notes: notes || req.notes,
      request_status_id: 6,
    }, { where: { request_id: requestId }, transaction: t });

    await t.commit();
    const completed = await findById(requestId);
    notifyRequestStatusChange(EVENTS.REQUEST_COMPLETED, completed);
    return completed;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================================
// Cancel request
// ============================================================
export const cancelRequest = async (requestId, userId, reason) => {
  const t = await db.sequelize.transaction();
  try {
    const req = await Request.findByPk(requestId, { transaction: t });
    if (!req) throw Object.assign(new Error("ບໍ່ພົບໃບເບີກ"), { statusCode: 404 });
    if (["ready","completed"].includes(req.status))
      throw Object.assign(new Error("ບໍ່ສາມາດຍົກເລີກໃບເບີກນີ້ໄດ້"), { statusCode: 400 });

    await Request.update({
      status: "cancelled", rejected_reason: reason,
      request_status_id: 7,
    }, { where: { request_id: requestId }, transaction: t });

    await t.commit();
    const cancelled = await findById(requestId);
    notifyRequestStatusChange(EVENTS.REQUEST_CANCELLED, cancelled);
    return cancelled;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================================
// Legacy helpers (kept for backward compat)
// ============================================================
export const findByBill   = async (bill) => Request.findOne({ where: { request_bill: bill } });
export const update       = async (id, data) => Request.update(data, { where: { request_id: id } });
export const findAllTypes = async () => RequestType.findAll({ order: [["request_type_id","ASC"]] });
export const findAllStatuses = async () => RequestStatus.findAll({ order: [["request_status_id","ASC"]] });
export const findDetailsByRequest = async (id) =>
  RequestDetail.findAll({ where: { request_id: id }, include: detailInclude });

export const findCartByUuid      = async (uuid) =>
  RequestItemCart.findAll({ where: { request_uuid: uuid }, include: [{ model: Warehouse, as: "warehouse" }, productInclude, { model: ItemPackType, as: "packType" }] });
export const findCartItemById    = async (id) =>
  RequestItemCart.findByPk(id, { include: [{ model: Warehouse, as: "warehouse" }, productInclude, { model: ItemPackType, as: "packType" }] });
export const addToCart           = async (data)   => RequestItemCart.create(data);
export const updateCartItem      = async (id, data) => RequestItemCart.update(data, { where: { request_item_cart_id: id } });
export const removeCartItem      = async (id)     => RequestItemCart.destroy({ where: { request_item_cart_id: id } });
export const clearCart           = async (uuid)   => RequestItemCart.destroy({ where: { request_uuid: uuid } });
export const createDetailBulk   = async (items)  => RequestDetail.bulkCreate(items);

export const generateBillNumber = async () => {
  const year = new Date().getFullYear();
  const last = await Request.findOne({ order: [["request_id","DESC"]] });
  const seq  = last ? last.request_id + 1 : 1;
  return `REQ-${year}-${String(seq).padStart(4,"0")}`;
};
export const generateBillNumberInTx = async (t) => {
  const year = new Date().getFullYear();
  const last = await Request.findOne({ order: [["request_id","DESC"]], transaction: t, lock: true });
  const seq  = last ? last.request_id + 1 : 1;
  return `REQ-${year}-${String(seq).padStart(4,"0")}`;
};
