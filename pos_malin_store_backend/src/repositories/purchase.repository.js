import { Op } from "sequelize";
import db from "../models/index.js";

const {
  Purchase, PurchaseDetail, PurchaseItemCart, PurchaseItemPart,
  PurchaseReceipt, PurchaseReceiptDetail, PurchasePayment, PurchaseStatusLog,
  Supplier, Warehouse, Branch, Employee, ItemProduct, ItemPackType,
  ItemProductCategory, WarehouseStock, StockMovement, SupplierProductCost,
  MovementType,
} = db;

// ============================================================
// Includes
// ============================================================
const detailInclude = [
  {
    model: ItemProduct, as: "product",
    include: [{ model: ItemPackType, as: "packType" }, { model: ItemProductCategory, as: "category" }],
  },
  { model: ItemPackType, as: "packType" },
];

const fullInclude = [
  { model: Supplier, as: "supplier" },
  { model: Warehouse, as: "warehouse" },
  { model: Branch, as: "branch" },
  { model: Employee, as: "creator", attributes: ["employee_id", "first_name", "last_name"] },
  { model: Employee, as: "approver", attributes: ["employee_id", "first_name", "last_name"] },
  { model: PurchaseDetail, as: "details", include: detailInclude },
  {
    model: PurchaseReceipt, as: "receipts",
    include: [
      { model: Employee, as: "receiver", attributes: ["employee_id", "first_name", "last_name"] },
      { model: Warehouse, as: "warehouse" },
      {
        model: PurchaseReceiptDetail, as: "details",
        include: [{ model: ItemProduct, as: "product" }],
      },
    ],
  },
  {
    model: PurchasePayment, as: "payments",
    include: [{ model: Employee, as: "payer", attributes: ["employee_id", "first_name", "last_name"] }],
  },
  {
    model: PurchaseStatusLog, as: "statusLogs",
    include: [{ model: Employee, as: "changer", attributes: ["employee_id", "first_name", "last_name"] }],
  },
];

// ============================================================
// Helper: Generate PO Number PO-YYYY-XXXX
// ============================================================
export const generatePONumber = async (t) => {
  const year = new Date().getFullYear();
  const last = await Purchase.findOne({
    where: db.sequelize.literal(`po_number LIKE 'PO-${year}-%'`),
    order: [["purchase_id", "DESC"]],
    transaction: t,
    lock: true,
  });
  let seq = 1;
  if (last?.po_number) {
    const parts = last.po_number.split("-");
    seq = (parseInt(parts[2]) || 0) + 1;
  } else if (last) {
    seq = last.purchase_id + 1;
  }
  return `PO-${year}-${String(seq).padStart(4, "0")}`;
};

// ============================================================
// Helper: Generate GRN Number GRN-YYYY-XXXX
// ============================================================
export const generateGRNNumber = async (t) => {
  const year = new Date().getFullYear();
  const last = await PurchaseReceipt.findOne({
    where: db.sequelize.literal(`grn_number LIKE 'GRN-${year}-%'`),
    order: [["receipt_id", "DESC"]],
    transaction: t,
    lock: true,
  });
  let seq = 1;
  if (last?.grn_number) {
    const parts = last.grn_number.split("-");
    seq = (parseInt(parts[2]) || 0) + 1;
  }
  return `GRN-${year}-${String(seq).padStart(4, "0")}`;
};

// ============================================================
// Helper: Log status change
// ============================================================
const logStatus = async (po_id, old_status, new_status, changed_by, reason, t) => {
  try {
    await PurchaseStatusLog.create(
      { po_id, old_status, new_status, changed_by, reason: reason || null },
      { transaction: t }
    );
  } catch {
    // Table may not exist before migration is run — skip silently
  }
};

// ============================================================
// Helper: Calculate totals
// ============================================================
const calcTotals = (items, discountAmount, discountPercent, vatPercent) => {
  const sub_total = items.reduce((s, i) => s + parseFloat(i.total_price || 0), 0);
  const discAmt = discountAmount > 0
    ? parseFloat(discountAmount)
    : sub_total * (parseFloat(discountPercent || 0) / 100);
  const afterDiscount = sub_total - discAmt;
  const vat_amount = afterDiscount * (parseFloat(vatPercent || 0) / 100);
  const grand_total = afterDiscount + vat_amount;
  return {
    sub_total: +sub_total.toFixed(2),
    discount_amount: +discAmt.toFixed(2),
    vat_amount: +vat_amount.toFixed(2),
    grand_total: +grand_total.toFixed(2),
    purchase_total_price: +grand_total.toFixed(2),
    balance: +grand_total.toFixed(2),
  };
};

// ============================================================
// Legacy helpers (backward compat with old cart-based flow)
// ============================================================
export const generateBillNumber = generatePONumber;
export const generateBillNumberInTx = generatePONumber;
export const findCartByUuid = async (purchase_uuid) =>
  PurchaseItemCart.findAll({ where: { purchase_uuid }, include: detailInclude });
export const findCartItemById = async (id) =>
  PurchaseItemCart.findByPk(id, { include: detailInclude });
export const addToCart = async (data) => PurchaseItemCart.create(data);
export const updateCartItem = async (id, data) =>
  PurchaseItemCart.update(data, { where: { purchase_item_cart_id: id } });
export const removeCartItem = async (id) =>
  PurchaseItemCart.destroy({ where: { purchase_item_cart_id: id } });
export const clearCart = async (uuid) =>
  PurchaseItemCart.destroy({ where: { purchase_uuid: uuid } });
export const findById = getPurchaseById;
export const findByBill = async (purchase_bill) =>
  Purchase.findOne({ where: { purchase_bill } });
export const create = async (data) => Purchase.create(data);
export const update = async (purchase_id, data) =>
  Purchase.update(data, { where: { purchase_id } });
export const createDetail = async (data) => PurchaseDetail.create(data);
export const createDetailBulk = async (items) => PurchaseDetail.bulkCreate(items);
export const createPartBulk = async (parts) => PurchaseItemPart.bulkCreate(parts);
export const findDetailsByPurchase = async (purchase_id) =>
  PurchaseDetail.findAll({ where: { purchase_id }, include: detailInclude });

// ============================================================
// 3.2 CRUD Operations
// ============================================================

export const createPurchase = async (data, userId) => {
  const {
    supplier_id, warehouse_id, branch_id,
    order_date, expected_date,
    discount_amount = 0, discount_percent = 0, vat_percent = 0,
    currency_code = "LAK", exchange_rate = 1,
    notes, terms, items,
  } = data;

  // Soft hierarchy check: purchase orders should receive stock into a main
  // warehouse. Only enforced when the chosen warehouse carries a level, so
  // legacy POs without hierarchy data keep working.
  if (warehouse_id) {
    const wh = await db.Warehouse.findByPk(warehouse_id);
    if (wh && wh.warehouse_level && wh.warehouse_level !== "main") {
      throw {
        status: 400,
        message: `ໃບສັ່ງຊື້ຄວນຮັບສິນຄ້າເຂົ້າຄັງໃຫຍ່ (main) ເທົ່ານັ້ນ — "${wh.warehouse_name}" ເປັນຄັງ ${wh.warehouse_level}`,
      };
    }
  }

  const t = await db.sequelize.transaction();
  try {

    // Build detail items with totals
    const detailItems = items.map((i) => {
      const total_price =
        parseFloat(i.quantity_ordered) * parseFloat(i.unit_cost) - parseFloat(i.discount_amount || 0);
      return { ...i, total_price: +total_price.toFixed(2) };
    });

    const totals = calcTotals(detailItems, discount_amount, discount_percent, vat_percent);
    const po_number = await generatePONumber(t);

    const po = await Purchase.create(
      {
        po_number,
        purchase_bill: po_number,
        supplier_id: supplier_id || null,
        warehouse_id: warehouse_id || null,
        branch_id: branch_id || null,
        status: "draft",
        order_date: order_date || new Date(),
        expected_date: expected_date || null,
        purchase_date: order_date || new Date(),
        discount_percent: parseFloat(discount_percent || 0),
        vat_percent: parseFloat(vat_percent || 0),
        currency_code,
        exchange_rate: parseFloat(exchange_rate || 1),
        notes: notes || null,
        terms: terms || null,
        created_by: userId,
        ...totals,
      },
      { transaction: t }
    );

    await PurchaseDetail.bulkCreate(
      detailItems.map((i) => ({
        purchase_id: po.purchase_id,
        item_product_id: i.item_product_id,
        item_pack_type_id: i.item_pack_type_id,
        quantity_ordered: i.quantity_ordered,
        quantity_received: 0,
        unit_cost: parseFloat(i.unit_cost),
        discount_amount: parseFloat(i.discount_amount || 0),
        total_price: i.total_price,
        expiry_date: i.expiry_date || null,
        production_date: i.production_date || null,
        batch_number: i.batch_number || null,
        notes: i.notes || null,
        // Legacy fields
        purchase_values: i.quantity_ordered,
        base_purchase_values: i.quantity_ordered,
        price_purchase: i.unit_cost,
        price_service: 0,
        created_by: userId,
      })),
      { transaction: t }
    );

    await logStatus(po.purchase_id, null, "draft", userId, null, t);
    await t.commit();
    return getPurchaseById(po.purchase_id);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

export const updatePurchase = async (poId, data, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const po = await Purchase.findByPk(poId, { transaction: t, lock: true });
    if (!po) throw new Error("ບໍ່ພົບໃບສັ່ງຊື້");
    if (po.status !== "draft") throw new Error("ສາມາດແກ້ໄຂໄດ້ສະເພາະ Draft ເທົ່ານັ້ນ");

    const {
      supplier_id, warehouse_id, branch_id,
      order_date, expected_date,
      discount_amount = 0, discount_percent = 0, vat_percent = 0,
      currency_code, exchange_rate,
      notes, terms, items,
    } = data;

    const detailItems = items.map((i) => {
      const total_price =
        parseFloat(i.quantity_ordered) * parseFloat(i.unit_cost) - parseFloat(i.discount_amount || 0);
      return { ...i, total_price: +total_price.toFixed(2) };
    });

    const totals = calcTotals(detailItems, discount_amount, discount_percent, vat_percent);

    await PurchaseDetail.destroy({ where: { purchase_id: poId }, transaction: t });

    await po.update(
      {
        supplier_id: supplier_id || po.supplier_id,
        warehouse_id: warehouse_id || po.warehouse_id,
        branch_id: branch_id || null,
        order_date: order_date || po.order_date,
        expected_date: expected_date || null,
        discount_percent: parseFloat(discount_percent || 0),
        vat_percent: parseFloat(vat_percent || 0),
        notes: notes ?? po.notes,
        terms: terms ?? po.terms,
        currency_code: currency_code || po.currency_code,
        exchange_rate: exchange_rate ? parseFloat(exchange_rate) : po.exchange_rate,
        ...totals,
      },
      { transaction: t }
    );

    await PurchaseDetail.bulkCreate(
      detailItems.map((i) => ({
        purchase_id: poId,
        item_product_id: i.item_product_id,
        item_pack_type_id: i.item_pack_type_id,
        quantity_ordered: i.quantity_ordered,
        quantity_received: 0,
        unit_cost: parseFloat(i.unit_cost),
        discount_amount: parseFloat(i.discount_amount || 0),
        total_price: i.total_price,
        expiry_date: i.expiry_date || null,
        production_date: i.production_date || null,
        batch_number: i.batch_number || null,
        notes: i.notes || null,
        purchase_values: i.quantity_ordered,
        base_purchase_values: i.quantity_ordered,
        price_purchase: i.unit_cost,
        price_service: 0,
        created_by: userId,
      })),
      { transaction: t }
    );

    await t.commit();
    return getPurchaseById(poId);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

export const deletePurchase = async (poId, userId) => {
  const po = await Purchase.findByPk(poId);
  if (!po) throw new Error("ບໍ່ພົບໃບສັ່ງຊື້");
  if (po.status !== "draft") throw new Error("ສາມາດລຶບໄດ້ສະເພາະ Draft ເທົ່ານັ້ນ");
  await Purchase.destroy({ where: { purchase_id: poId } });
};

export const getPurchases = async ({
  page = 1, limit = 10, status, supplier_id, search, date_from, date_to,
}) => {
  const offset = (page - 1) * limit;
  const where = {};

  if (status) where.status = status;
  if (supplier_id) where.supplier_id = parseInt(supplier_id);
  if (search) {
    where[Op.or] = [
      { po_number: { [Op.like]: `%${search}%` } },
      { purchase_bill: { [Op.like]: `%${search}%` } },
    ];
  }
  if (date_from || date_to) {
    where.order_date = {};
    if (date_from) where.order_date[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to);
      end.setHours(23, 59, 59, 999);
      where.order_date[Op.lte] = end;
    }
  }

  const result = await Purchase.findAndCountAll({
    where,
    include: [
      { model: Supplier, as: "supplier" },
      { model: Warehouse, as: "warehouse" },
      { model: Employee, as: "creator", attributes: ["employee_id", "first_name", "last_name"] },
    ],
    limit,
    offset,
    order: [["purchase_id", "DESC"]],
    distinct: true,
  });

  return {
    data: result.rows,
    pagination: {
      totalItems: result.count,
      totalPages: Math.ceil(result.count / limit),
      currentPage: page,
      limit,
    },
  };
};

// compat alias
export const findAllPaginated = async (params) => {
  const { limit, offset, search, date_from, date_to, bill_status_id } = params;
  const page = offset / limit + 1;
  const result = await getPurchases({
    page, limit, search, date_from, date_to,
    status: bill_status_id !== null && bill_status_id !== undefined ? String(bill_status_id) : undefined,
  });
  return { count: result.pagination.totalItems, rows: result.data };
};

export async function getPurchaseById(poId) {
  try {
    return await Purchase.findByPk(poId, { include: fullInclude });
  } catch {
    // Fallback: new tables (receipts/payments/statusLogs) may not exist yet — use minimal include
    return Purchase.findByPk(poId, {
      include: [
        { model: Supplier, as: "supplier" },
        { model: Warehouse, as: "warehouse" },
        { model: Branch, as: "branch" },
        { model: Employee, as: "creator", attributes: ["employee_id", "first_name", "last_name"] },
        { model: PurchaseDetail, as: "details", include: detailInclude },
      ],
    });
  }
}

// ============================================================
// 3.3 Workflow Operations
// ============================================================

export const submitPurchase = async (poId, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const po = await Purchase.findByPk(poId, { transaction: t, lock: true });
    if (!po) throw new Error("ບໍ່ພົບໃບສັ່ງຊື້");
    if (po.status !== "draft") throw new Error("ສາມາດສົ່ງໄດ້ສະເພາະ Draft ເທົ່ານັ້ນ");

    const details = await PurchaseDetail.findAll({ where: { purchase_id: poId }, transaction: t });
    if (!details.length) throw new Error("ຕ້ອງມີລາຍການສິນຄ້າຢ່າງໜ້ອຍ 1 ລາຍການ");

    const old_status = po.status;
    await po.update({ status: "pending" }, { transaction: t });
    await logStatus(poId, old_status, "pending", userId, null, t);
    await t.commit();
    return getPurchaseById(poId);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

export const approvePurchase = async (poId, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const po = await Purchase.findByPk(poId, { transaction: t, lock: true });
    if (!po) throw new Error("ບໍ່ພົບໃບສັ່ງຊື້");
    if (po.status !== "pending") throw new Error("ສາມາດອະນຸມັດໄດ້ສະເພາະ Pending ເທົ່ານັ້ນ");

    const old_status = po.status;
    await po.update({ status: "approved", approved_by: userId, approved_at: new Date() }, { transaction: t });
    await logStatus(poId, old_status, "approved", userId, null, t);
    await t.commit();
    return getPurchaseById(poId);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

export const markAsOrdered = async (poId, userId, reference_no) => {
  const t = await db.sequelize.transaction();
  try {
    const po = await Purchase.findByPk(poId, { transaction: t, lock: true });
    if (!po) throw new Error("ບໍ່ພົບໃບສັ່ງຊື້");
    if (po.status !== "approved") throw new Error("ຕ້ອງ Approved ກ່ອນ");

    const old_status = po.status;
    await po.update(
      { status: "ordered", reference_no: reference_no || po.reference_no, order_date: po.order_date || new Date() },
      { transaction: t }
    );
    await logStatus(poId, old_status, "ordered", userId, null, t);
    await t.commit();
    return getPurchaseById(poId);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

export const receivePurchase = async (poId, receiptData, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const po = await Purchase.findByPk(poId, {
      include: [{ model: PurchaseDetail, as: "details" }],
      transaction: t,
      lock: true,
    });
    if (!po) throw new Error("ບໍ່ພົບໃບສັ່ງຊື້");
    if (!["ordered", "partial"].includes(po.status))
      throw new Error("ຕ້ອງ Ordered/Partial ກ່ອນຮັບສິນຄ້າ");

    const { received_date, warehouse_id, notes, items } = receiptData;

    // Validate & update each detail quantity
    for (const item of items) {
      const detail = po.details.find((d) => d.purchase_detail_id === item.po_detail_id);
      if (!detail) throw new Error(`ບໍ່ພົບລາຍການ detail_id: ${item.po_detail_id}`);

      const already = parseFloat(detail.quantity_received || 0);
      const ordered = parseFloat(detail.quantity_ordered || detail.purchase_values || 0);
      const remaining = ordered - already;

      if (parseFloat(item.quantity_received) > remaining)
        throw new Error(`ຈຳນວນຮັບເກີນ: ${detail.purchase_detail_id} (ຍັງເຫຼືອ ${remaining})`);

      await PurchaseDetail.update(
        { quantity_received: already + parseFloat(item.quantity_received) },
        { where: { purchase_detail_id: item.po_detail_id }, transaction: t }
      );
    }

    // Create GRN
    const grn_number = await generateGRNNumber(t);
    const receipt = await PurchaseReceipt.create(
      {
        po_id: poId,
        grn_number,
        received_date,
        received_by: userId,
        warehouse_id,
        total_items: items.length,
        notes: notes || null,
        is_partial: false,
      },
      { transaction: t }
    );

    await PurchaseReceiptDetail.bulkCreate(
      items.map((i) => ({
        receipt_id: receipt.receipt_id,
        po_detail_id: i.po_detail_id,
        item_product_id: i.item_product_id,
        quantity_received: parseFloat(i.quantity_received),
        unit_cost: parseFloat(i.unit_cost || 0),
        expiry_date: i.expiry_date || null,
        production_date: i.production_date || null,
        batch_number: i.batch_number || null,
        notes: i.notes || null,
      })),
      { transaction: t }
    );

    // Update stock
    for (const item of items) {
      const detail = po.details.find((d) => d.purchase_detail_id === item.po_detail_id);
      const qty = parseFloat(item.quantity_received);

      let stock = await WarehouseStock.findOne({
        where: { warehouse_id, product_id: item.item_product_id },
        transaction: t,
        lock: true,
      });

      let newQty;
      if (stock) {
        newQty = parseFloat(stock.total_quantity) + qty;
        await WarehouseStock.update(
          {
            total_quantity: newQty,
            expiry_date: item.expiry_date || stock.expiry_date,
            production_date: item.production_date || stock.production_date,
            received_date,
          },
          { where: { stock_id: stock.stock_id }, transaction: t }
        );
      } else {
        newQty = qty;
        await WarehouseStock.create(
          {
            warehouse_id,
            product_id: item.item_product_id,
            total_quantity: qty,
            expiry_date: item.expiry_date || null,
            production_date: item.production_date || null,
            received_date,
          },
          { transaction: t }
        );
      }

      try {
        const inType = await MovementType.findOne({
          where: { is_positive: 1 },
          order: [["movement_type_id", "ASC"]],
        });
        if (inType) {
          await StockMovement.create(
            {
              product_id: item.item_product_id,
              branch_id: po.branch_id || 1,
              movement_type_id: inType.movement_type_id,
              reference_id: receipt.receipt_id,
              quantity_change: qty,
              balance_after: newQty,
              employee_id: userId,
              description: `ຮັບເຂົ້າ ${grn_number}|po:${poId}|wh:${warehouse_id}`,
            },
            { transaction: t }
          );
        }
      } catch (mvErr) {
        console.warn("⚠️  Stock movement log skipped:", mvErr.message);
      }
    }

    // Determine new PO status
    const updatedDetails = await PurchaseDetail.findAll({ where: { purchase_id: poId }, transaction: t });
    const allReceived = updatedDetails.every(
      (d) => parseFloat(d.quantity_received || 0) >= parseFloat(d.quantity_ordered || d.purchase_values || 0)
    );
    const newStatus = allReceived ? "received" : "partial";

    await PurchaseReceipt.update({ is_partial: !allReceived }, { where: { receipt_id: receipt.receipt_id }, transaction: t });

    const old_status = po.status;
    await Purchase.update(
      { status: newStatus, actual_date: allReceived ? new Date() : null },
      { where: { purchase_id: poId }, transaction: t }
    );
    await logStatus(poId, old_status, newStatus, userId, null, t);
    await t.commit();
    return { grn_number, po: await getPurchaseById(poId) };
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

export const closePurchase = async (poId, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const po = await Purchase.findByPk(poId, { transaction: t, lock: true });
    if (!po) throw new Error("ບໍ່ພົບໃບສັ່ງຊື້");
    if (po.status !== "received") throw new Error("ຕ້ອງ Received ກ່ອນປິດ PO");

    const old_status = po.status;
    await po.update({ status: "closed", closed_by: userId, closed_at: new Date() }, { transaction: t });
    await logStatus(poId, old_status, "closed", userId, null, t);
    await t.commit();
    return getPurchaseById(poId);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

export const cancelPurchase = async (poId, userId, reason) => {
  const t = await db.sequelize.transaction();
  try {
    const po = await Purchase.findByPk(poId, { transaction: t, lock: true });
    if (!po) throw new Error("ບໍ່ພົບໃບສັ່ງຊື້");
    if (["received", "closed"].includes(po.status))
      throw new Error("ບໍ່ສາມາດຍົກເລີກ PO ທີ່ຮັບສິນຄ້າແລ້ວ");

    const old_status = po.status;
    await po.update(
      { status: "cancelled", cancelled_by: userId, cancelled_at: new Date(), cancelled_reason: reason || null },
      { transaction: t }
    );
    await logStatus(poId, old_status, "cancelled", userId, reason, t);
    await t.commit();
    return getPurchaseById(poId);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================================
// 3.4 Payment Operations
// ============================================================

export const addPayment = async (poId, paymentData, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const po = await Purchase.findByPk(poId, { transaction: t, lock: true });
    if (!po) throw new Error("ບໍ່ພົບໃບສັ່ງຊື້");

    const amount = parseFloat(paymentData.amount);
    const newPaid = parseFloat(po.paid_amount || 0) + amount;
    const grand = parseFloat(po.grand_total || 0);
    const newBalance = grand - newPaid;
    const payment_status = newPaid >= grand ? "paid" : newPaid > 0 ? "partial" : "unpaid";

    const payment = await PurchasePayment.create(
      {
        po_id: poId,
        amount,
        payment_date: paymentData.payment_date,
        payment_method: paymentData.payment_method || null,
        reference_no: paymentData.reference_no || null,
        notes: paymentData.notes || null,
        paid_by: userId,
      },
      { transaction: t }
    );

    await po.update({ paid_amount: +newPaid.toFixed(2), balance: +newBalance.toFixed(2), payment_status }, { transaction: t });
    await t.commit();
    return { payment, po: await getPurchaseById(poId) };
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

export const getPayments = async (poId) => {
  return PurchasePayment.findAll({
    where: { po_id: poId },
    include: [{ model: Employee, as: "payer", attributes: ["employee_id", "first_name", "last_name"] }],
    order: [["payment_id", "DESC"]],
  });
};

// ============================================================
// 3.5 Helper Functions
// ============================================================

export const getSupplierLastPrice = async (supplierId, productId) => {
  const cost = await SupplierProductCost.findOne({
    where: { supplier_id: supplierId, product_id: productId },
    order: [["effective_date", "DESC"]],
    include: [{ model: Supplier, as: "supplier" }],
  });
  if (!cost) return null;
  return { last_price: cost.cost_price, effective_date: cost.effective_date, supplier: cost.supplier };
};

export const getProductPriceComparison = async (productId) => {
  return SupplierProductCost.findAll({
    where: { product_id: productId },
    include: [{ model: Supplier, as: "supplier" }],
    order: [["effective_date", "DESC"]],
    limit: 20,
  });
};

export const getLowStockProducts = async ({ warehouseId, threshold = 10 }) => {
  const stocks = await WarehouseStock.findAll({
    where: {
      ...(warehouseId ? { warehouse_id: warehouseId } : {}),
      total_quantity: { [Op.lte]: parseFloat(threshold) },
    },
    include: [
      {
        model: ItemProduct,
        as: "product",
        include: [{ model: ItemPackType, as: "packType" }],
      },
      { model: Warehouse, as: "warehouse" },
    ],
    order: [["total_quantity", "ASC"]],
  });
  return stocks;
};

export const getPurchaseStats = async ({ date_from, date_to, supplier_id } = {}) => {
  const where = {};
  if (supplier_id) where.supplier_id = parseInt(supplier_id);
  if (date_from || date_to) {
    where.order_date = {};
    if (date_from) where.order_date[Op.gte] = new Date(date_from);
    if (date_to) where.order_date[Op.lte] = new Date(date_to);
  }

  const statuses = ["draft", "pending", "approved", "ordered", "partial", "received", "closed", "cancelled"];
  const counts = {};
  for (const s of statuses) {
    counts[s] = await Purchase.count({ where: { ...where, status: s } });
  }

  const totals = await Purchase.findOne({
    where,
    attributes: [
      [db.sequelize.fn("SUM", db.sequelize.col("grand_total")), "total_amount"],
      [db.sequelize.fn("SUM", db.sequelize.col("paid_amount")), "paid_amount"],
      [db.sequelize.fn("SUM", db.sequelize.col("balance")), "balance"],
    ],
    raw: true,
  });

  return { counts, ...totals };
};

// ============================================================
// Legacy: confirmFromCart (used by old route)
// ============================================================
export const confirmFromCart = async (data, userId) => {
  const t = await db.sequelize.transaction();
  try {
    const { purchase_uuid, warehouse_id, supplier_id, branch_id, purchase_date, notes } = data;

    const cartItems = await PurchaseItemCart.findAll({ where: { purchase_uuid }, include: detailInclude });
    if (!cartItems.length) throw new Error("ບໍ່ພົບສິນຄ້າໃນ Cart");

    let total_price = 0;
    const detailsData = [];
    const batchRef = `wh:${warehouse_id || 0}:${purchase_uuid}`;

    for (const item of cartItems) {
      const line_total = parseFloat(item.purchase_values) * parseFloat(item.price_purchase) + parseFloat(item.price_service || 0);
      total_price += line_total;
      detailsData.push({
        item_product_id: item.item_product_id,
        item_pack_type_id: item.item_pack_type_id,
        purchase_values: item.purchase_values,
        base_purchase_values: item.base_purchase_values,
        price_purchase: item.price_purchase,
        price_service: item.price_service || 0,
        quantity_ordered: item.purchase_values,
        unit_cost: item.price_purchase,
        total_price: line_total,
        purchase_uuid: batchRef,
        created_by: userId,
      });
    }

    const po_number = await generatePONumber(t);
    const po = await Purchase.create(
      {
        po_number,
        purchase_bill: po_number,
        supplier_id: supplier_id || null,
        warehouse_id: warehouse_id || null,
        branch_id: branch_id || null,
        status: "received",
        bill_status_id: 2,
        purchase_total_price: total_price,
        grand_total: total_price,
        sub_total: total_price,
        balance: total_price,
        order_date: purchase_date || new Date(),
        purchase_date: purchase_date || new Date(),
        created_by: userId,
      },
      { transaction: t }
    );

    const details = await PurchaseDetail.bulkCreate(
      detailsData.map((d) => ({ ...d, purchase_id: po.purchase_id })),
      { transaction: t }
    );

    // Add stock
    for (const item of cartItems) {
      if (!warehouse_id) continue;
      const qty = parseFloat(item.base_purchase_values);
      let stock = await WarehouseStock.findOne({ where: { warehouse_id, product_id: item.item_product_id }, transaction: t, lock: true });
      let newQty;
      if (stock) {
        newQty = parseFloat(stock.total_quantity) + qty;
        await WarehouseStock.update({ total_quantity: newQty }, { where: { stock_id: stock.stock_id }, transaction: t });
      } else {
        newQty = qty;
        await WarehouseStock.create({ warehouse_id, product_id: item.item_product_id, total_quantity: qty }, { transaction: t });
      }
      await StockMovement.create({
        product_id: item.item_product_id,
        branch_id: branch_id || 1,
        movement_type_id: 1,
        reference_id: po.purchase_id,
        quantity_change: qty,
        balance_after: newQty,
        employee_id: userId,
        description: `ສັ່ງຊື້ ${po_number}|wh:${warehouse_id}`,
      }, { transaction: t });
    }

    await PurchaseItemCart.destroy({ where: { purchase_uuid }, transaction: t });
    await logStatus(po.purchase_id, null, "received", userId, null, t);
    await t.commit();
    return getPurchaseById(po.purchase_id);
  } catch (err) {
    await t.rollback();
    throw err;
  }
};
