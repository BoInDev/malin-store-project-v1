import { randomUUID } from "crypto";
import * as purchaseRepo from "../repositories/purchase.repository.js";
import * as warehouseRepo from "../repositories/warehouse.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination } from "../utils/pagination.util.js";
import db from "../models/index.js";

// ============================================
// GET /api/purchases
// Query: page, limit, search, status, supplier_id, date_from, date_to
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit } = getPagination(req.query);
    const { search = "", date_from, date_to, status, supplier_id } = req.query;
    const result = await purchaseRepo.getPurchases({
      page, limit, search,
      date_from: date_from || null,
      date_to: date_to || null,
      status: status || null,
      supplier_id: supplier_id || null,
    });
    // getPurchases returns { data, pagination } directly
    return paginationResponse(res, "ດຶງຂໍ້ມູນໃບສັ່ງຊື້ສຳເລັດ", result.data, result.pagination);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/purchases/stats
// Query: date_from, date_to, supplier_id
// ============================================
export const getStats = async (req, res, next) => {
  try {
    const { date_from, date_to, supplier_id } = req.query;
    const raw = await purchaseRepo.getPurchaseStats({ date_from, date_to, supplier_id });
    const counts = raw.counts ?? {};
    const stats = {
      total: Object.values(counts).reduce((s, v) => s + (v || 0), 0),
      draft: counts.draft ?? 0,
      pending: counts.pending ?? 0,
      approved: counts.approved ?? 0,
      ordered: counts.ordered ?? 0,
      partial: counts.partial ?? 0,
      received: counts.received ?? 0,
      closed: counts.closed ?? 0,
      cancelled: counts.cancelled ?? 0,
      total_grand: parseFloat(raw.total_amount) || 0,
      total_paid: parseFloat(raw.paid_amount) || 0,
      total_balance: parseFloat(raw.balance) || 0,
    };
    return successResponse(res, "ດຶງສະຖິຕິໃບສັ່ງຊື້ສຳເລັດ", stats);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/purchases/low-stock
// Query: warehouse_id, threshold
// ============================================
export const getLowStock = async (req, res, next) => {
  try {
    const { warehouse_id, threshold = 10 } = req.query;
    const stocks = await purchaseRepo.getLowStockProducts({
      warehouseId: warehouse_id ? parseInt(warehouse_id) : null,
      threshold: parseInt(threshold),
    });

    // Enrich each item with last purchase cost + supplier
    const items = await Promise.all(stocks.map(async (s) => {
      const productId = s.product_id;

      // Last purchase detail for this product
      const lastDetail = await db.PurchaseDetail.findOne({
        where: { item_product_id: productId },
        order: [["purchase_detail_id", "DESC"]],
        attributes: ["unit_cost", "purchase_id"],
        include: [{
          model: db.Purchase,
          as: "purchase",
          attributes: ["supplier_id"],
          include: [{ model: db.Supplier, as: "supplier", attributes: ["supplier_id", "supplier_name"] }],
        }],
      });

      return {
        item_product_id:   s.product?.item_product_id ?? productId,
        item_product_name: s.product?.item_name ?? "—",
        item_product_code: s.product?.item_code ?? null,
        total_quantity:    parseFloat(s.total_quantity),
        warehouse_id:      s.warehouse_id,
        warehouse_name:    s.warehouse?.warehouse_name ?? null,
        last_unit_cost:    lastDetail ? parseFloat(lastDetail.unit_cost) : null,
        supplier_id:       lastDetail?.purchase?.supplier?.supplier_id ?? null,
        supplier_name:     lastDetail?.purchase?.supplier?.supplier_name ?? null,
      };
    }));

    return successResponse(res, "ດຶງສິນຄ້າໃກ້ໝົດສຳເລັດ", items);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/purchases/supplier-price/:supplier_id/:product_id
// ============================================
export const getSupplierPrice = async (req, res, next) => {
  try {
    const { supplier_id, product_id } = req.params;
    const data = await purchaseRepo.getSupplierLastPrice(supplier_id, product_id);
    return successResponse(res, "ດຶງລາຄາຜູ້ສະໜອງສຳເລັດ", data);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/purchases/price-comparison/:product_id
// ============================================
export const getPriceComparison = async (req, res, next) => {
  try {
    const data = await purchaseRepo.getProductPriceComparison(req.params.product_id);
    return successResponse(res, "ດຶງຂໍ້ມູນປຽບທຽບລາຄາສຳເລັດ", data);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/purchases/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const purchase = await purchaseRepo.getPurchaseById(req.params.id);
    if (!purchase) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນໃບສັ່ງຊື້", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", purchase);
  } catch (err) { next(err); }
};

// ============================================
// POST /api/purchases — create draft PO
// ============================================
export const createPurchase = async (req, res, next) => {
  try {
    const purchase = await purchaseRepo.createPurchase(req.body, req.userId);
    return successResponse(res, "ສ້າງໃບສັ່ງຊື້ (Draft) ສຳເລັດ", purchase, 201);
  } catch (err) { next(err); }
};

// ============================================
// PUT /api/purchases/:id — update draft PO
// ============================================
export const updatePurchase = async (req, res, next) => {
  try {
    const purchase = await purchaseRepo.updatePurchase(req.params.id, req.body, req.userId);
    return successResponse(res, "ແກ້ໄຂໃບສັ່ງຊື້ສຳເລັດ", purchase);
  } catch (err) { next(err); }
};

// ============================================
// DELETE /api/purchases/:id — delete draft PO
// ============================================
export const deletePurchase = async (req, res, next) => {
  try {
    await purchaseRepo.deletePurchase(req.params.id, req.userId);
    return successResponse(res, "ລຶບໃບສັ່ງຊື້ສຳເລັດ");
  } catch (err) { next(err); }
};

// ============================================
// POST /api/purchases/:id/submit — draft → pending
// ============================================
export const submitPurchase = async (req, res, next) => {
  try {
    const purchase = await purchaseRepo.submitPurchase(req.params.id, req.userId);
    return successResponse(res, "ສົ່ງໃບສັ່ງຊື້ສຳເລັດ — ລໍຖ້າອະນຸມັດ", purchase);
  } catch (err) { next(err); }
};

// ============================================
// POST /api/purchases/:id/approve — pending → approved
// ============================================
export const approvePurchase = async (req, res, next) => {
  try {
    const purchase = await purchaseRepo.approvePurchase(req.params.id, req.userId);
    return successResponse(res, "ອະນຸມັດໃບສັ່ງຊື້ສຳເລັດ", purchase);
  } catch (err) { next(err); }
};

// ============================================
// POST /api/purchases/:id/order — approved → ordered
// ============================================
export const markOrdered = async (req, res, next) => {
  try {
    const purchase = await purchaseRepo.markAsOrdered(req.params.id, req.userId);
    return successResponse(res, "ອັບເດດສະຖານະ 'ສັ່ງຊື້ແລ້ວ' ສຳເລັດ", purchase);
  } catch (err) { next(err); }
};

// ============================================
// POST /api/purchases/:id/receive — GRN (receive goods)
// Body: { received_date, warehouse_id, notes, items[] }
// ============================================
export const receivePurchase = async (req, res, next) => {
  try {
    const purchase = await purchaseRepo.receivePurchase(req.params.id, req.body, req.userId);
    return successResponse(res, "ຮັບສິນຄ້າເຂົ້າຄັງສຳເລັດ", purchase, 201);
  } catch (err) { next(err); }
};

// ============================================
// POST /api/purchases/:id/close — received → closed
// ============================================
export const closePurchase = async (req, res, next) => {
  try {
    const purchase = await purchaseRepo.closePurchase(req.params.id, req.userId);
    return successResponse(res, "ປິດໃບສັ່ງຊື້ສຳເລັດ", purchase);
  } catch (err) { next(err); }
};

// ============================================
// PUT /api/purchases/:id/cancel
// Body: { reason }
// ============================================
export const cancelPurchase = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const purchase = await purchaseRepo.cancelPurchase(req.params.id, reason, req.userId);
    return successResponse(res, "ຍົກເລີກໃບສັ່ງຊື້ສຳເລັດ", purchase);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/purchases/:id/payments
// ============================================
export const getPayments = async (req, res, next) => {
  try {
    const payments = await purchaseRepo.getPayments(req.params.id);
    return successResponse(res, "ດຶງຂໍ້ມູນການຈ່າຍເງິນສຳເລັດ", payments);
  } catch (err) { next(err); }
};

// ============================================
// POST /api/purchases/:id/payments
// Body: { amount, payment_date, payment_method, reference_no, notes }
// ============================================
export const addPayment = async (req, res, next) => {
  try {
    const purchase = await purchaseRepo.addPayment(req.params.id, req.body, req.userId);
    return successResponse(res, "ບັນທຶກການຈ່າຍເງິນສຳເລັດ", purchase, 201);
  } catch (err) { next(err); }
};

// ============================================
// Legacy: Cart APIs (DB-based, UUID per session)
// ============================================

// POST /api/purchases/cart
export const newCartUuid = async (req, res, next) => {
  try {
    const purchase_uuid = randomUUID();
    return successResponse(res, "ສ້າງ Cart ໃໝ່ສຳເລັດ", { purchase_uuid, items: [] }, 201);
  } catch (err) { next(err); }
};

// GET /api/purchases/cart/:uuid
export const getCart = async (req, res, next) => {
  try {
    const { uuid } = req.params;
    const items = await purchaseRepo.findCartByUuid(uuid);
    const total = items.reduce(
      (sum, item) =>
        sum +
        parseFloat(item.purchase_values) * parseFloat(item.price_purchase) +
        parseFloat(item.price_service || 0),
      0
    );
    return successResponse(res, "ດຶງຂໍ້ມູນ Cart ສຳເລັດ", {
      purchase_uuid: uuid,
      items,
      total_items: items.length,
      grand_total: total,
    });
  } catch (err) { next(err); }
};

// POST /api/purchases/cart/:uuid/items
export const addToCart = async (req, res, next) => {
  try {
    const { uuid } = req.params;
    const {
      item_product_id, item_pack_type_id,
      purchase_values, base_purchase_values,
      price_purchase, price_service, expiry_date,
    } = req.body;

    const product = await db.ItemProduct.findByPk(item_product_id);
    if (!product) return errorResponse(res, "ບໍ່ພົບສິນຄ້າ", 404);

    const packType = await db.ItemPackType.findByPk(item_pack_type_id);
    if (!packType) return errorResponse(res, "ບໍ່ພົບຫນ່ວຍ", 404);

    const item = await purchaseRepo.addToCart({
      item_product_id,
      item_pack_type_id,
      purchase_values,
      base_purchase_values,
      price_purchase,
      price_service: price_service || 0,
      created_by: req.userId,
      purchase_uuid: uuid,
      ...(expiry_date ? { expiry_date } : {}),
    });

    const created = await purchaseRepo.findCartItemById(item.purchase_item_cart_id);
    return successResponse(res, "ເພີ່ມສິນຄ້າໃນ Cart ສຳເລັດ", created, 201);
  } catch (err) { next(err); }
};

// PUT /api/purchases/cart/:uuid/items/:cart_id
export const updateCartItem = async (req, res, next) => {
  try {
    const { cart_id } = req.params;
    const { purchase_values, base_purchase_values, price_purchase, price_service } = req.body;

    const item = await purchaseRepo.findCartItemById(cart_id);
    if (!item) return errorResponse(res, "ບໍ່ພົບລາຍການໃນ Cart", 404);

    await purchaseRepo.updateCartItem(cart_id, {
      purchase_values,
      base_purchase_values,
      price_purchase,
      price_service: price_service || 0,
    });

    const updated = await purchaseRepo.findCartItemById(cart_id);
    return successResponse(res, "ແກ້ໄຂ Cart ສຳເລັດ", updated);
  } catch (err) { next(err); }
};

// DELETE /api/purchases/cart/:uuid/items/:cart_id
export const removeFromCart = async (req, res, next) => {
  try {
    const { cart_id } = req.params;
    const item = await purchaseRepo.findCartItemById(cart_id);
    if (!item) return errorResponse(res, "ບໍ່ພົບລາຍການໃນ Cart", 404);

    await purchaseRepo.removeCartItem(cart_id);
    return successResponse(res, "ລຶບລາຍການໃນ Cart ສຳເລັດ");
  } catch (err) { next(err); }
};

// DELETE /api/purchases/cart/:uuid
export const clearCart = async (req, res, next) => {
  try {
    await purchaseRepo.clearCart(req.params.uuid);
    return successResponse(res, "ລ້າງ Cart ສຳເລັດ");
  } catch (err) { next(err); }
};

// ============================================
// Legacy: POST /api/purchases/confirm-from-cart
// ============================================
export const confirmFromCart = async (req, res, next) => {
  const t = await db.sequelize.transaction();
  try {
    const { purchase_uuid, warehouse_id, branch_id, supplier_id, purchase_date, notes } = req.body;

    const cartItems = await purchaseRepo.findCartByUuid(purchase_uuid);
    if (!cartItems || cartItems.length === 0) {
      await t.rollback();
      return errorResponse(res, "ບໍ່ມີສິນຄ້າໃນ Cart", 400);
    }

    const warehouse = await warehouseRepo.findById(warehouse_id);
    if (!warehouse) {
      await t.rollback();
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຄັງສິນຄ້າ", 404);
    }

    const totalPrice = cartItems.reduce(
      (sum, item) =>
        sum +
        parseFloat(item.purchase_values) * parseFloat(item.price_purchase) +
        parseFloat(item.price_service || 0),
      0
    );

    const po_number = await purchaseRepo.generatePONumber(t);

    const purchase = await db.Purchase.create(
      {
        po_number,
        purchase_bill: po_number,
        bill_status_id: 2,
        status: "received",
        supplier_id: supplier_id || null,
        warehouse_id,
        branch_id: branch_id || null,
        purchase_total_price: totalPrice,
        grand_total: totalPrice,
        sub_total: totalPrice,
        paid_amount: 0,
        balance: totalPrice,
        payment_status: "unpaid",
        created_by: req.userId,
        purchase_date: purchase_date || new Date(),
        order_date: purchase_date || new Date(),
        notes: notes || null,
      },
      { transaction: t }
    );

    for (const item of cartItems) {
      const qty = parseFloat(item.base_purchase_values);

      const existingStock = await db.WarehouseStock.findOne({
        where: { warehouse_id, product_id: item.item_product_id },
        transaction: t,
        lock: true,
      });

      let newQty;
      if (existingStock) {
        newQty = parseFloat(existingStock.total_quantity) + qty;
        await db.WarehouseStock.update(
          { total_quantity: newQty },
          { where: { stock_id: existingStock.stock_id }, transaction: t }
        );
      } else {
        newQty = qty;
        await db.WarehouseStock.create(
          { warehouse_id, product_id: item.item_product_id, total_quantity: newQty },
          { transaction: t }
        );
      }

      await db.StockMovement.create(
        {
          product_id: item.item_product_id,
          branch_id: branch_id || 1,
          movement_type_id: 1,
          reference_id: purchase.purchase_id,
          quantity_change: qty,
          balance_after: newQty,
          employee_id: req.userId,
          description: `ຮັບເຂົ້າ ${po_number}|wh:${warehouse_id}`,
        },
        { transaction: t }
      );
    }

    await db.PurchaseDetail.bulkCreate(
      cartItems.map((item) => ({
        purchase_id: purchase.purchase_id,
        item_product_id: item.item_product_id,
        item_pack_type_id: item.item_pack_type_id,
        purchase_values: item.purchase_values,
        base_purchase_values: item.base_purchase_values,
        price_purchase: item.price_purchase,
        price_service: item.price_service || 0,
        quantity_ordered: item.purchase_values,
        quantity_received: item.base_purchase_values,
        unit_cost: item.price_purchase,
        total_price:
          parseFloat(item.purchase_values) * parseFloat(item.price_purchase) +
          parseFloat(item.price_service || 0),
        created_by: req.userId,
        purchase_uuid,
      })),
      { transaction: t }
    );

    await db.PurchaseItemCart.destroy({ where: { purchase_uuid }, transaction: t });
    await t.commit();

    const created = await purchaseRepo.getPurchaseById(purchase.purchase_id);
    return successResponse(res, "ສ້າງ ແລະ ຮັບໃບສັ່ງຊື້ສຳເລັດ", created, 201);
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

// ============================================
// Legacy: PUT /api/purchases/:id/status
// ============================================
export const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { bill_status_id } = req.body;

    const purchase = await purchaseRepo.findById(id);
    if (!purchase) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນໃບສັ່ງຊື້", 404);

    await purchaseRepo.update(id, { bill_status_id });
    const updated = await purchaseRepo.findById(id);
    return successResponse(res, "ອັບເດດສະຖານະສຳເລັດ", updated);
  } catch (err) { next(err); }
};

// Legacy alias: PUT /api/purchases/:id/confirm (old flow = approve + receive at once)
export const confirmPurchase = approvePurchase;
