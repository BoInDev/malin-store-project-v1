import * as saleRepo from "../repositories/sale.repository.js";
import * as memberRepo from "../repositories/membership.repository.js";
import { successResponse, errorResponse, paginationResponse } from "../utils/response.util.js";
import { getPagination, getPagingData } from "../utils/pagination.util.js";
import db from "../models/index.js";
import { randomUUID } from "crypto";

// In-memory POS cart store: uuid → items[]
const cartStore = new Map();

// ============================================
// GET /api/sales/payment-statuses
// GET /api/sales/payment-types
// ============================================
export const getPaymentStatuses = async (req, res, next) => {
  try {
    const data = await saleRepo.findAllPaymentStatuses();
    return successResponse(res, "ດຶງຂໍ້ມູນສະຖານະການຊຳລະສຳເລັດ", data);
  } catch (err) { next(err); }
};

export const getPaymentTypes = async (req, res, next) => {
  try {
    const data = await saleRepo.findAllPaymentTypes();
    return successResponse(res, "ດຶງຂໍ້ມູນວິທີຊຳລະສຳເລັດ", data);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/sales/summary/today
// ============================================
export const getSummaryToday = async (req, res, next) => {
  try {
    const summary = await saleRepo.getSalesSummaryToday();
    return successResponse(res, "ດຶງຂໍ້ມູນສະຫຼຸບວັນນີ້ສຳເລັດ", summary[0]);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/sales/summary/top-products?limit=10&date_from=&date_to=
// ============================================
export const getTopProducts = async (req, res, next) => {
  try {
    const { limit = 10, date_from, date_to, sort_by = "revenue" } = req.query;
    const data = await saleRepo.getTopSellingProducts({
      limit: parseInt(limit),
      date_from: date_from || null,
      date_to: date_to || null,
      sort_by: ["revenue", "qty"].includes(sort_by) ? sort_by : "revenue",
    });
    return successResponse(res, "ດຶງຂໍ້ມູນສິນຄ້າຂາຍດີສຳເລັດ", data);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/sales/summary/by-date?from=&to=
// ============================================
export const getProfitSummary = async (req, res, next) => {
  try {
    const { date_from, date_to } = req.query;
    const data = await saleRepo.getSalesProfitSummary({
      date_from: date_from || null,
      date_to: date_to || null,
    });
    return successResponse(res, "ດຶງຂໍ້ມູນກຳໄລສຳເລັດ", data);
  } catch (err) { next(err); }
};

export const getSummaryByDate = async (req, res, next) => {
  try {
    const { from: date_from, to: date_to } = req.query;
    const data = await saleRepo.getSalesByDateRange({
      date_from: date_from || null,
      date_to: date_to || null,
    });
    return successResponse(res, "ດຶງຂໍ້ມູນຍອດຂາຍຕາມວັນທີສຳເລັດ", data);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/sales
// Query: ?page=&limit=&search=&payment_status_id=&payment_type_id=&date_from=&date_to=&customer_id=
// ============================================
export const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { search = "", payment_status_id, payment_type_id, date_from, date_to, customer_id } = req.query;

    const result = await saleRepo.findAllPaginated({
      limit,
      offset,
      search,
      payment_status_id: payment_status_id ? parseInt(payment_status_id) : null,
      payment_type_id: payment_type_id ? parseInt(payment_type_id) : null,
      date_from: date_from || null,
      date_to: date_to || null,
      customer_id: customer_id ? parseInt(customer_id) : null,
      add_by: null,
    });

    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນການຂາຍສຳເລັດ", data, pagination);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/sales/customer-orders
// ============================================
export const getCustomerOrders = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { search = "", date_from, date_to } = req.query;

    const result = await saleRepo.findCustomerOrders({
      limit,
      offset,
      search,
      date_from: date_from || null,
      date_to: date_to || null,
    });

    const { data, pagination } = getPagingData(result, page, limit);
    return paginationResponse(res, "ດຶງຂໍ້ມູນ Order ລູກຄ້າສຳເລັດ", data, pagination);
  } catch (err) { next(err); }
};

// ============================================
// GET /api/sales/:id
// ============================================
export const getById = async (req, res, next) => {
  try {
    const sale = await saleRepo.findById(req.params.id);
    if (!sale) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນການຂາຍ", 404);
    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", sale);
  } catch (err) { next(err); }
};

// ============================================
// POST /api/sales  (POS create sale)
// Body: { customer_id, items[], vat_id, bill_discount_price,
//         cash_receive, credit_card, payment_type_id, branch_id, warehouse_id }
// ============================================
export const createSale = async (req, res, next) => {
  const t = await db.sequelize.transaction();
  try {
    const {
      customer_id,
      items,
      bill_discount_price,
      redeem_points = 0,
      cash_receive,
      transfer_amount,
      transfer_reference,
      currency_code_id,
      exchange_rate_id,
      payment_type_id,
      payment_description,
      branch_id,
      float_id,
      bank_name,
    } = req.body;

    // ດຶງ warehouse_id ຈາກ employee record ອັດຕະໂນມັດ
    const employee = await db.Employee.findByPk(req.userId, {
      attributes: ["warehouse_id"],
    });
    const warehouse_id = employee?.warehouse_id || null;

    if (!warehouse_id) {
      await t.rollback();
      return errorResponse(
        res,
        "ທ່ານຍັງບໍ່ໄດ້ assign ສາງ, ກະລຸນາຕິດຕໍ່ Admin ເພື່ອຕັ້ງຄ່າ",
        403
      );
    }

    // ດຶງ VAT settings
    const vatSettings = await db.Settings.findByPk(1);
    const vatEnabled   = vatSettings?.vat_enabled   ?? 1;
    const vatInclusive = vatSettings?.vat_inclusive  ?? 0;

    // ກວດ cash float — ຖ້າໃຫ້ float_id ມາ ຕ້ອງ open ຢູ່
    if (float_id) {
      const cashFloat = await db.CashFloat.findOne({
        where: { float_id, status: 1 },
        transaction: t,
      });
      if (!cashFloat) {
        await t.rollback();
        return errorResponse(res, "Float ນີ້ບໍ່ມີ ຫຼື ປິດແລ້ວ, ກະລຸນາເປີດ shift ກ່ອນ", 400);
      }
    }

    // Step 1: Validate products + check stock + calculate totals
    let total_bill = 0;
    let total_vat_amount = 0;
    const detailsData = [];

    for (const item of items) {
      const { item_product_id, quantity, unit_price, discount_amount = 0 } = item;

      const product = await db.ItemProduct.findByPk(item_product_id, {
        include: [{ model: db.VatType, as: "vatType", attributes: ["vat_rate"] }],
        transaction: t,
      });
      if (!product) {
        await t.rollback();
        return errorResponse(res, `ບໍ່ພົບສິນຄ້າ ID: ${item_product_id}`, 404);
      }
      if (product.status_id !== 1) {
        await t.rollback();
        return errorResponse(res, `ສິນຄ້າ "${product.item_name}" ບໍ່ໄດ້ເປີດໃຊ້ງານ`, 400);
      }

      const stock = await db.WarehouseStock.findOne({
        where: { warehouse_id, product_id: item_product_id },
        transaction: t,
        lock: true,
      });
      if (!stock) {
        await t.rollback();
        return errorResponse(res, `ສິນຄ້າ "${product.item_name}" ບໍ່ມີໃນຄັງທີ່ assign`, 400);
      }
      if (parseFloat(stock.total_quantity) < parseFloat(quantity)) {
        await t.rollback();
        return errorResponse(
          res,
          `ສິນຄ້າ "${product.item_name}" ສະຕັອກຍັງເຫຼືອ ${stock.total_quantity} — ຕ້ອງການ ${quantity}`,
          400
        );
      }

      const item_subtotal = parseFloat(quantity) * parseFloat(unit_price) - parseFloat(discount_amount);
      const vatRate = vatEnabled ? parseFloat(product.vatType?.vat_rate || 0) : 0;
      const item_vat = vatInclusive ? 0 : item_subtotal * (vatRate / 100);

      total_bill += item_subtotal;
      total_vat_amount += item_vat;

      // Snapshot cost at time of sale (COGS)
      const lastPurchase = await db.PurchaseDetail.findOne({
        where: { item_product_id },
        order: [["purchase_detail_id", "DESC"]],
        attributes: ["unit_cost"],
        transaction: t,
      });
      const unit_cost = lastPurchase ? parseFloat(lastPurchase.unit_cost) : 0;

      detailsData.push({
        item_product_id,
        quantity,
        unit_price,
        unit_cost,
        discount_amount,
        total_price: item_subtotal,
        _name: product.item_name,
      });
    }

    // Step 2: Calculate totals (with points redeem discount)
    let redeemDiscount = 0;
    if (customer_id && redeem_points > 0) {
      redeemDiscount = await memberRepo.calcRedeemDiscount(redeem_points);
    }
    const netsale_values = total_bill + total_vat_amount;
    const grand_total_price = Math.max(0, netsale_values - parseFloat(bill_discount_price || 0) - redeemDiscount);

    const cashPaid     = parseFloat(cash_receive || 0);
    const transferPaid = parseFloat(transfer_amount || 0);
    const totalReceived = cashPaid + transferPaid;
    const billing_price = totalReceived - grand_total_price;
    const payment_status_id = totalReceived >= grand_total_price ? 1 : totalReceived > 0 ? 3 : 2;

    // effective VAT % ສຳລັບ display (weighted avg)
    const effectiveVatPct = total_bill > 0 ? (total_vat_amount / total_bill) * 100 : 0;

    // Step 3: Generate unique bill number (locked within transaction)
    const year = new Date().getFullYear();
    const lastSale = await db.SaleItem.findOne({
      order: [["sale_item_id", "DESC"]],
      transaction: t,
      lock: true,
    });
    const seq = lastSale ? lastSale.sale_item_id + 1 : 1;
    const sale_bill_number = `SALE-${year}-${String(seq).padStart(4, "0")}`;

    // Step 4: Create SaleItem header
    const sale = await db.SaleItem.create(
      {
        sale_bill_number,
        customer_id: customer_id || null,
        total_bill,
        vat_id: parseFloat(effectiveVatPct.toFixed(2)),
        bill_discount_price: bill_discount_price || 0,
        netsale_values,
        grand_total_price,
        cash_receive: cashPaid,
        credit_card: 0,
        currency_code_id: currency_code_id || "LAK",
        exchange_rate_id: exchange_rate_id || 1,
        billing_price: billing_price > 0 ? billing_price : 0,
        payment_status_id,
        payment_type_id,
        status_bill_id: null,
        add_by: req.userId,
        payment_date: payment_status_id === 1 ? new Date() : null,
        payment_by: payment_status_id === 1 ? req.userId : null,
        payment_description: payment_description || null,
        float_id: float_id || null,
        bank_name: bank_name || null,
        transfer_amount: transferPaid,
        transfer_reference: transfer_reference || null,
      },
      { transaction: t }
    );

    // Step 5: Create SaleItemDetails (bulk)
    await db.SaleItemDetail.bulkCreate(
      detailsData.map((d) => ({
        sale_item_id: sale.sale_item_id,
        item_product_id: d.item_product_id,
        quantity: d.quantity,
        unit_price: d.unit_price,
        unit_cost: d.unit_cost,
        discount_amount: d.discount_amount,
        total_price: d.total_price,
      })),
      { transaction: t }
    );

    // Step 6: Deduct warehouse stock + log movements
    if (warehouse_id) {
      const outType = await db.MovementType.findOne({
        where: { is_positive: 0 },
        order: [["movement_type_id", "ASC"]],
      });

      for (const item of detailsData) {
        const stock = await db.WarehouseStock.findOne({
          where: { warehouse_id, product_id: item.item_product_id },
          transaction: t,
          lock: true,
        });
        const newQty = parseFloat(stock.total_quantity) - parseFloat(item.quantity);
        await db.WarehouseStock.update(
          { total_quantity: newQty },
          { where: { stock_id: stock.stock_id }, transaction: t }
        );
        if (outType) {
          try {
            await db.StockMovement.create(
              {
                product_id: item.item_product_id,
                branch_id: branch_id || 1,
                movement_type_id: outType.movement_type_id,
                reference_id: sale.sale_item_id,
                quantity_change: -parseFloat(item.quantity),
                balance_after: newQty,
                employee_id: req.userId,
                description: `ຂາຍ ${sale_bill_number}|wh:${warehouse_id}`,
              },
              { transaction: t }
            );
          } catch (mvErr) {
            console.warn("⚠️  Stock movement log skipped:", mvErr.message);
          }
        }
      }
    }

    // Step 7: Points — redeem first, then earn
    let membershipResult = { pointsEarned: 0, newBalance: 0 };
    if (customer_id && payment_status_id === 1) {
      // Redeem points (ກ່ອນ)
      if (redeem_points > 0) {
        await memberRepo.redeemPoints(customer_id, redeem_points, sale.sale_item_id, t);
      }
      // Earn points ຈາກຍອດທີ່ຈ່າຍຈິງ (ຫຼັງ redeem)
      membershipResult = await memberRepo.earnPoints(
        customer_id,
        grand_total_price,
        sale.sale_item_id,
        t
      );
    }

    await t.commit();

    const created = await saleRepo.findById(sale.sale_item_id);
    return successResponse(
      res,
      "ສ້າງໃບຂາຍສຳເລັດ",
      {
        sale: created,
        change: billing_price > 0 ? billing_price : 0,
        membership: membershipResult,
      },
      201
    );
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

// ============================================
// PUT /api/sales/:id/cancel
// ຍົກເລີກໃບຂາຍ + ຄືນ stock + ຕັດ points
// ============================================
export const cancelSale = async (req, res, next) => {
  const t = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const { description } = req.body;

    const sale = await saleRepo.findById(id);
    if (!sale) {
      await t.rollback();
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນການຂາຍ", 404);
    }
    if (sale.status_bill_id === 0) {
      await t.rollback();
      return errorResponse(res, "ໃບຂາຍນີ້ຖືກຍົກເລີກແລ້ວ", 400);
    }

    // Reverse stock: find all movements linked to this sale
    const movements = await db.StockMovement.findAll({
      where: { reference_id: parseInt(id) },
      transaction: t,
    });

    for (const mv of movements) {
      // warehouse_id is encoded in description as "...|wh:123"
      const match = mv.description?.match(/\|wh:(\d+)/);
      if (!match) continue;

      const warehouse_id = parseInt(match[1]);
      const reverseQty = Math.abs(parseFloat(mv.quantity_change));

      const stock = await db.WarehouseStock.findOne({
        where: { warehouse_id, product_id: mv.product_id },
        transaction: t,
        lock: true,
      });

      if (stock) {
        const newQty = parseFloat(stock.total_quantity) + reverseQty;
        await db.WarehouseStock.update(
          { total_quantity: newQty },
          { where: { stock_id: stock.stock_id }, transaction: t }
        );
        await db.StockMovement.create(
          {
            product_id: mv.product_id,
            branch_id: mv.branch_id,
            movement_type_id: 3,
            reference_id: parseInt(id),
            quantity_change: reverseQty,
            balance_after: newQty,
            employee_id: req.userId,
            description: `ຍົກເລີກ ${sale.sale_bill_number}|wh:${warehouse_id}`,
          },
          { transaction: t }
        );
      }
    }

    // Cut customer points if they were awarded (paid sale)
    if (sale.customer_id && sale.payment_status_id === 1) {
      const pointsToRemove = Math.floor(parseFloat(sale.grand_total_price) / 10000);
      if (pointsToRemove > 0) {
        const customer = await db.Customer.findByPk(sale.customer_id, { transaction: t });
        if (customer) {
          const newPoints = Math.max(0, parseFloat(customer.points || 0) - pointsToRemove);
          await db.Customer.update(
            { points: newPoints },
            { where: { customer_id: sale.customer_id }, transaction: t }
          );
        }
      }
    }

    // Mark sale as cancelled (status_bill_id = 0)
    await db.SaleItem.update(
      {
        status_bill_id: 0,
        payment_description: description || `ຍົກເລີກໂດຍ employee_id:${req.userId}`,
      },
      { where: { sale_item_id: parseInt(id) }, transaction: t }
    );

    await t.commit();
    return successResponse(res, "ຍົກເລີກໃບຂາຍສຳເລັດ");
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

// ============================================
// PUT /api/sales/:id/payment
// ============================================
export const updatePayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { payment_status_id, cash_receive, credit_card, payment_description } = req.body;

    const sale = await saleRepo.findById(id);
    if (!sale) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນການຂາຍ", 404);
    if (sale.payment_status_id === 1) {
      return errorResponse(res, "ໃບຂາຍນີ້ຊຳລະຄົບແລ້ວ", 400);
    }

    await saleRepo.update(id, {
      payment_status_id,
      cash_receive: cash_receive || sale.cash_receive,
      credit_card: credit_card || sale.credit_card,
      payment_description: payment_description || null,
      payment_date: payment_status_id === 1 ? new Date() : null,
      payment_by: payment_status_id === 1 ? req.userId : null,
    });

    const updated = await saleRepo.findById(id);
    return successResponse(res, "ອັບເດດການຊຳລະສຳເລັດ", updated);
  } catch (err) { next(err); }
};

// ============================================
// PUT /api/sales/:id/confirm
// Admin ຢືນຢັນ customer order + ຕັດ stock
// Body: { warehouse_id, branch_id }
// ============================================
export const confirmOrder = async (req, res, next) => {
  const t = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const { warehouse_id, branch_id } = req.body;

    const sale = await saleRepo.findById(id);
    if (!sale) {
      await t.rollback();
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນ Order", 404);
    }
    if (sale.status_bill_id !== 1) {
      await t.rollback();
      return errorResponse(res, "Order ນີ້ບໍ່ຢູ່ໃນສະຖານະລໍຖ້າຢືນຢັນ", 400);
    }

    // Check + deduct stock for each item
    if (warehouse_id) {
      for (const detail of sale.details) {
        const stock = await db.WarehouseStock.findOne({
          where: { warehouse_id, product_id: detail.item_product_id },
          transaction: t,
          lock: true,
        });
        if (!stock) {
          await t.rollback();
          return errorResponse(res, `ສິນຄ້າ ID ${detail.item_product_id} ບໍ່ມີໃນຄັງທີ່ເລືອກ`, 400);
        }
        if (parseFloat(stock.total_quantity) < parseFloat(detail.quantity)) {
          await t.rollback();
          return errorResponse(
            res,
            `ສິນຄ້າ ID ${detail.item_product_id} ສະຕັອກບໍ່ພຽງພໍ (ຍັງເຫຼືອ: ${stock.total_quantity})`,
            400
          );
        }
        const newQty = parseFloat(stock.total_quantity) - parseFloat(detail.quantity);
        await db.WarehouseStock.update(
          { total_quantity: newQty },
          { where: { stock_id: stock.stock_id }, transaction: t }
        );
        await db.StockMovement.create(
          {
            product_id: detail.item_product_id,
            branch_id: branch_id || 1,
            movement_type_id: 2,
            reference_id: parseInt(id),
            quantity_change: -parseFloat(detail.quantity),
            balance_after: newQty,
            employee_id: req.userId,
            description: `ຢືນຢັນ Order ${sale.sale_bill_number}|wh:${warehouse_id}`,
          },
          { transaction: t }
        );
      }
    }

    await db.SaleItem.update(
      { status_bill_id: 2 },
      { where: { sale_item_id: parseInt(id) }, transaction: t }
    );

    await t.commit();
    const updated = await saleRepo.findById(id);
    return successResponse(res, "ຢືນຢັນ Order ສຳເລັດ", updated);
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

// ============================================
// PUT /api/sales/:id/ship
// ============================================
export const shipOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const sale = await saleRepo.findById(id);
    if (!sale) return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນ Order", 404);
    if (sale.status_bill_id !== 2) {
      return errorResponse(res, "Order ຕ້ອງຢືນຢັນກ່ອນຈຶ່ງຈະສົ່ງໄດ້", 400);
    }

    await saleRepo.update(id, { status_bill_id: 3 });
    const updated = await saleRepo.findById(id);
    return successResponse(res, "ອັບເດດສະຖານະການຈັດສົ່ງສຳເລັດ", updated);
  } catch (err) { next(err); }
};

// ============================================
// PUT /api/sales/:id/deliver
// ============================================
export const deliverOrder = async (req, res, next) => {
  const t = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const sale = await saleRepo.findById(id);
    if (!sale) {
      await t.rollback();
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນ Order", 404);
    }
    if (sale.status_bill_id !== 3) {
      await t.rollback();
      return errorResponse(res, "Order ຕ້ອງຢູ່ໃນສະຖານະກຳລັງຈັດສົ່ງກ່ອນ", 400);
    }

    await db.SaleItem.update(
      {
        status_bill_id: 4,
        payment_status_id: 1,
        payment_date: new Date(),
        payment_by: req.userId,
      },
      { where: { sale_item_id: parseInt(id) }, transaction: t }
    );

    // Award customer points on delivery
    if (sale.customer_id) {
      const pointsToAdd = Math.floor(parseFloat(sale.grand_total_price) / 10000);
      if (pointsToAdd > 0) {
        await db.Customer.increment("points", {
          by: pointsToAdd,
          where: { customer_id: sale.customer_id },
          transaction: t,
        });
      }
    }

    await t.commit();
    const updated = await saleRepo.findById(id);
    return successResponse(res, "ຢືນຢັນການຮັບສິນຄ້າສຳເລັດ", updated);
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

// ============================================
// Cart APIs (in-memory, per server instance)
// ============================================

// POST /api/sales/cart
export const createCart = async (req, res, next) => {
  try {
    const uuid = randomUUID();
    cartStore.set(uuid, []);
    return successResponse(res, "ສ້າງຕະກ້າສຳເລັດ", { uuid, items: [], total: 0 }, 201);
  } catch (err) { next(err); }
};

// GET /api/sales/cart/:uuid
export const getCart = async (req, res, next) => {
  try {
    const { uuid } = req.params;
    if (!cartStore.has(uuid)) return errorResponse(res, "ບໍ່ພົບຕະກ້າ", 404);
    const items = cartStore.get(uuid);
    const total = items.reduce((sum, i) => sum + i.total_price, 0);
    return successResponse(res, "ດຶງຂໍ້ມູນຕະກ້າສຳເລັດ", { uuid, items, total });
  } catch (err) { next(err); }
};

// POST /api/sales/cart/:uuid/items
export const addCartItem = async (req, res, next) => {
  try {
    const { uuid } = req.params;
    const { item_product_id, quantity, unit_price, discount_amount = 0 } = req.body;

    if (!cartStore.has(uuid)) return errorResponse(res, "ບໍ່ພົບຕະກ້າ", 404);

    const product = await db.ItemProduct.findByPk(item_product_id);
    if (!product) return errorResponse(res, "ບໍ່ພົບສິນຄ້າ", 404);

    const items = cartStore.get(uuid);
    const existing = items.find((i) => i.item_product_id === item_product_id);

    if (existing) {
      existing.quantity = parseFloat(existing.quantity) + parseFloat(quantity);
      existing.total_price =
        existing.quantity * parseFloat(existing.unit_price) - parseFloat(existing.discount_amount);
    } else {
      const item_id = items.length > 0 ? Math.max(...items.map((i) => i.item_id)) + 1 : 1;
      const total_price =
        parseFloat(quantity) * parseFloat(unit_price) - parseFloat(discount_amount);
      items.push({
        item_id,
        item_product_id,
        item_name: product.item_name,
        quantity: parseFloat(quantity),
        unit_price: parseFloat(unit_price),
        discount_amount: parseFloat(discount_amount),
        total_price,
      });
    }

    const total = items.reduce((sum, i) => sum + i.total_price, 0);
    return successResponse(res, "ເພີ່ມສິນຄ້າໃສ່ຕະກ້າສຳເລັດ", { uuid, items, total });
  } catch (err) { next(err); }
};

// DELETE /api/sales/cart/:uuid/items/:item_id
export const removeCartItem = async (req, res, next) => {
  try {
    const { uuid, item_id } = req.params;
    if (!cartStore.has(uuid)) return errorResponse(res, "ບໍ່ພົບຕະກ້າ", 404);

    const items = cartStore.get(uuid);
    const idx = items.findIndex((i) => i.item_id === parseInt(item_id));
    if (idx === -1) return errorResponse(res, "ບໍ່ພົບສິນຄ້າໃນຕະກ້າ", 404);

    items.splice(idx, 1);
    const total = items.reduce((sum, i) => sum + i.total_price, 0);
    return successResponse(res, "ລຶບສິນຄ້າຈາກຕະກ້າສຳເລັດ", { uuid, items, total });
  } catch (err) { next(err); }
};

// DELETE /api/sales/cart/:uuid
export const clearCart = async (req, res, next) => {
  try {
    const { uuid } = req.params;
    if (!cartStore.has(uuid)) return errorResponse(res, "ບໍ່ພົບຕະກ້າ", 404);
    cartStore.delete(uuid);
    return successResponse(res, "ລ້າງຕະກ້າສຳເລັດ");
  } catch (err) { next(err); }
};
