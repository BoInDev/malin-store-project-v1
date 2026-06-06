import sequelize from "../config/db.config.js";
import { Op } from "sequelize";
import {
  Refund, RefundDetail, SaleItem, SaleItemDetail,
  WarehouseStock, StockMovement, Customer,
  CashFloat, CashTransaction, ItemProduct, ItemPackType,
  Warehouse, Employee, Settings
} from "../models/index.js";

// ============================================
// Helper: Generate refund number
// ============================================
const generateRefundNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `REF-${year}-`;

  const last = await Refund.findOne({
    where: {
      refund_number: { [Op.like]: `${prefix}%` }
    },
    order: [["refund_id", "DESC"]],
  });

  let nextNum = 1;
  if (last) {
    const lastNum = parseInt(last.refund_number.split("-")[2]);
    nextNum = lastNum + 1;
  }

  return `${prefix}${String(nextNum).padStart(4, "0")}`;
};

// ============================================
// Helper: Get setting value
// tb_settings is a single-row config table (not key/value), so map the
// keys we use onto its columns. Keys without a column fall back to default.
// ============================================
const getSetting = async (key, defaultValue) => {
  try {
    const cfg = await Settings.findOne({ order: [["id", "ASC"]] });
    if (cfg && cfg[key] !== undefined && cfg[key] !== null) {
      return cfg[key];
    }
    return defaultValue;
  } catch (error) {
    console.warn(`Setting ${key} not available, using default:`, defaultValue);
    return defaultValue;
  }
};

// ============================================
// ⭐ Get bill detail for refund (POS history)
// ============================================
export const getBillForRefund = async (saleItemId) => {
  const sale = await SaleItem.findByPk(saleItemId, {
    include: [
      {
        model: SaleItemDetail,
        as: "details",
        include: [
          {
            model: ItemProduct,
            as: "product",
            attributes: ["item_product_id", "item_name", "item_code"],
            include: [
              {
                model: ItemPackType,
                as: "packType",
                attributes: ["item_pack_type_id", "item_pack_type_name"]
              },
            ],
          },
        ],
      },
      {
        model: Customer,
        as: "customer",
        attributes: ["customer_id", "first_name", "last_name", "phone_number", "points"]
      },
      {
        model: Employee,
        as: "employee",
        attributes: ["employee_id", "first_name", "last_name"]
      },
      {
        model: Refund,
        as: "refunds",
        include: [
          { model: RefundDetail, as: "details" }
        ]
      },
    ],
  });

  if (!sale) {
    throw new Error("ບໍ່ພົບບິນ");
  }

  // Check if sale is completed/paid (POS sales: payment_status_id = 1 = ຊຳລະແລ້ວ)
  if (sale.payment_status_id !== 1) {
    throw new Error("ສາມາດຄືນເງິນສະເພາະບິນທີ່ຊຳລະແລ້ວ");
  }

  // Check refund window
  const refundWindowDays = parseInt(await getSetting("refund_window_days", "30"));
  const daysSince = Math.floor(
    (Date.now() - new Date(sale.add_date).getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSince > refundWindowDays) {
    throw new Error(`ບິນເກີນ ${refundWindowDays} ມື້ ບໍ່ສາມາດຄືນເງິນໄດ້`);
  }

  // Calculate remaining quantity per item
  const itemsWithRemaining = sale.details.map(item => {
    const qtyRefunded = parseFloat(item.quantity_refunded || 0);
    const qtyOriginal = parseFloat(item.quantity);
    return {
      ...item.toJSON(),
      quantity_remaining: qtyOriginal - qtyRefunded,
      can_refund: qtyOriginal - qtyRefunded > 0,
    };
  });

  return {
    ...sale.toJSON(),
    details: itemsWithRemaining,
    can_refund: sale.refund_status !== "full",
    days_since: daysSince,
    refund_window_days: refundWindowDays,
  };
};

// ============================================
// ⭐ Create refund
// ============================================
export const createRefund = async ({
  sale_item_id,
  refund_type,         // 'full' or 'partial'
  reason,             // enum
  reason_note,
  refund_method,      // 'cash', 'transfer', 'store_credit'
  refund_reference,
  return_to_stock,
  items,              // [{ sale_item_detail_id, quantity_refunded, reason_note, return_to_stock, warehouse_id }]
  user_id,
}) => {
  const t = await sequelize.transaction();

  try {
    // 1. Get original sale with lock
    const sale = await SaleItem.findByPk(sale_item_id, {
      include: [
        {
          model: SaleItemDetail,
          as: "details",
          include: [{ model: ItemProduct, as: "product" }]
        },
        { model: Customer, as: "customer" }
      ],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!sale) throw new Error("ບໍ່ພົບບິນ");
    if (sale.payment_status_id !== 1) throw new Error("ບິນຍັງບໍ່ໄດ້ຊຳລະ");
    if (sale.refund_status === "full") throw new Error("ບິນຄືນເງິນເຕັມແລ້ວ");

    // 2. Validate items
    if (!items || items.length === 0) {
      throw new Error("ບໍ່ມີລາຍການຄືນ");
    }

    // 3. Validate quantity per item
    let totalRefund = 0;
    const validatedItems = [];

    for (const refundItem of items) {
      const saleDetail = sale.details.find(
        i => i.sale_item_detail_id === refundItem.sale_item_detail_id
      );

      if (!saleDetail) {
        throw new Error(`ບໍ່ພົບລາຍການ ${refundItem.sale_item_detail_id}`);
      }

      const qtyOriginal = parseFloat(saleDetail.quantity);
      const qtyAlreadyRefunded = parseFloat(saleDetail.quantity_refunded || 0);
      const qtyRemaining = qtyOriginal - qtyAlreadyRefunded;
      const qtyRequested = parseFloat(refundItem.quantity_refunded);

      if (qtyRequested > qtyRemaining) {
        throw new Error(
          `ສິນຄ້າ ${saleDetail.product?.item_name || saleDetail.item_product_id}: ` +
          `ຄືນໄດ້ສູງສຸດ ${qtyRemaining} (ຂໍ ${qtyRequested})`
        );
      }

      if (qtyRequested <= 0) {
        throw new Error("ຈຳນວນຄືນຕ້ອງມາກກວ່າ 0");
      }

      // Calculate refund amount
      const unitPrice = parseFloat(saleDetail.unit_price);
      const discountPerUnit = parseFloat(saleDetail.discount_amount || 0) / qtyOriginal;
      const refundAmount = (unitPrice - discountPerUnit) * qtyRequested;

      totalRefund += refundAmount;

      validatedItems.push({
        sale_item_detail_id: saleDetail.sale_item_detail_id,
        item_product_id: saleDetail.item_product_id,
        item_pack_type_id: saleDetail.item_pack_type_id || null,
        quantity_original: qtyOriginal,
        quantity_refunded: qtyRequested,
        unit_price: unitPrice,
        discount_amount: discountPerUnit * qtyRequested,
        refund_amount: refundAmount,
        reason_note: refundItem.reason_note || null,
        return_to_stock: refundItem.return_to_stock !== undefined
          ? refundItem.return_to_stock
          : return_to_stock,
        warehouse_id: refundItem.warehouse_id || null,
        batch_number: refundItem.batch_number || null,
      });
    }

    // 4. Calculate points to deduct (proportional to the refunded portion).
    //    Points are not stored on the sale, so derive what the sale earned
    //    from settings (points_earn_per, e.g. 1 point per 10,000 LAK).
    let pointsDeducted = 0;
    if (sale.customer_id) {
      const earnPer = parseInt(await getSetting("points_earn_per", "10000")) || 10000;
      const grandTotal = parseFloat(sale.grand_total_price);
      const pointsEarned = Math.floor(grandTotal / earnPer);
      if (pointsEarned > 0 && grandTotal > 0) {
        pointsDeducted = Math.round((totalRefund / grandTotal) * pointsEarned);
      }
    }

    // 5. Get active cash float (if cash refund). Float status is a TINYINT
    //    where 1 = open. There is no running-balance column on the float,
    //    so we record the payout as a cash transaction (txn_type='out').
    let floatId = null;
    if (refund_method === "cash") {
      const float = await CashFloat.findOne({
        where: { employee_id: user_id, status: 1 },
        order: [["float_id", "DESC"]],
        transaction: t,
      });

      if (!float) {
        throw new Error("ກະລຸນາເປີດ Cash Float ກ່ອນຄືນເງິນສົດ");
      }

      floatId = float.float_id;
    }

    // 6. Generate refund number
    const refundNumber = await generateRefundNumber();

    // 7. Create Refund header
    const refund = await Refund.create({
      refund_number: refundNumber,
      sale_item_id: sale_item_id,
      sale_bill_number: sale.sale_bill_number,
      refund_type: refund_type,
      reason,
      reason_note: reason_note || null,
      total_refund: totalRefund,
      refund_method: refund_method,
      refund_reference: refund_reference || null,
      return_to_stock: return_to_stock,
      points_deducted: pointsDeducted,
      float_id: floatId,
      status: "completed",
      created_by: user_id,
      approved_by: user_id,        // auto-approve for now
      approved_at: new Date(),
      completed_at: new Date(),
    }, { transaction: t });

    // 8. Create Refund Details + Update stock
    for (const item of validatedItems) {
      // Insert detail
      await RefundDetail.create({
        refund_id: refund.refund_id,
        ...item,
      }, { transaction: t });

      // Update sale_item_detail.quantity_refunded
      await SaleItemDetail.increment("quantity_refunded", {
        by: item.quantity_refunded,
        where: { sale_item_detail_id: item.sale_item_detail_id },
        transaction: t,
      });

      // ⭐ Return stock (if return_to_stock = true).
      //    Defective items are NOT returned to sellable stock.
      if (item.return_to_stock && reason !== "defective") {
        // Resolve the warehouse to return into. The original POS sale-out
        // movement encodes the warehouse as "...|wh:<id>" in its description
        // (see sale.controller.createSale). Prefer an explicit warehouse_id.
        let targetWarehouseId = item.warehouse_id || null;
        let originalBranchId = 1;

        const originalMv = await StockMovement.findOne({
          where: {
            reference_id: sale_item_id,
            product_id: item.item_product_id,
            movement_type_id: 2, // Sale Out
          },
          order: [["movement_id", "DESC"]],
          transaction: t,
        });

        if (originalMv) {
          originalBranchId = originalMv.branch_id || 1;
          if (!targetWarehouseId) {
            const match = originalMv.description?.match(/\|wh:(\d+)/);
            if (match) targetWarehouseId = parseInt(match[1]);
          }
        }

        // Last-resort fallback so a refund never silently skips stock return.
        if (!targetWarehouseId) targetWarehouseId = 1;

        // Find / lock warehouse stock record
        const stock = await WarehouseStock.findOne({
          where: { warehouse_id: targetWarehouseId, product_id: item.item_product_id },
          transaction: t,
          lock: t.LOCK.UPDATE,
        });

        const balanceBefore = stock ? parseFloat(stock.total_quantity) : 0;
        const balanceAfter = balanceBefore + item.quantity_refunded;

        if (stock) {
          await WarehouseStock.update(
            { total_quantity: balanceAfter },
            { where: { stock_id: stock.stock_id }, transaction: t }
          );
        } else {
          await WarehouseStock.create({
            warehouse_id: targetWarehouseId,
            product_id: item.item_product_id,
            total_quantity: balanceAfter,
          }, { transaction: t });
        }

        // Record the resolved warehouse on the refund detail
        await RefundDetail.update(
          { warehouse_id: targetWarehouseId },
          { where: { refund_id: refund.refund_id, sale_item_detail_id: item.sale_item_detail_id }, transaction: t }
        );

        // ⭐ Create Stock Movement (movement_type_id 7 = Return In)
        await StockMovement.create({
          product_id: item.item_product_id,
          branch_id: originalBranchId,
          movement_type_id: 7,
          movement_type: "return-in",
          quantity_change: +item.quantity_refunded,
          balance_before: balanceBefore,
          balance_after: balanceAfter,
          reference_type: "refund",
          reference_id: refund.refund_id,
          reference_number: refundNumber,
          employee_id: user_id,
          performed_by: user_id,
          to_warehouse_id: targetWarehouseId,
          description: `ຄືນ ${refundNumber}|wh:${targetWarehouseId}|ref:${sale.sale_bill_number}`,
          notes: `Refund: ${reason} - ${reason_note || ""}`,
        }, { transaction: t });
      }
    }

    // 9. Update sale_item totals
    const newTotalRefunded = parseFloat(sale.total_refunded || 0) + totalRefund;
    const grandTotal = parseFloat(sale.grand_total_price);
    let newRefundStatus = "partial";

    if (newTotalRefunded >= grandTotal) {
      newRefundStatus = "full";
    }

    await sale.update({
      total_refunded: newTotalRefunded,
      refund_status: newRefundStatus,
    }, { transaction: t });

    // 10. ⭐ Log cash payout on the float (if cash refund). The float has no
    //     running-balance column; the cash-out transaction is the source of
    //     truth and is reflected when the float is reconciled at close.
    if (refund_method === "cash" && floatId) {
      await CashTransaction.create({
        float_id: floatId,
        txn_type: "out",
        amount: totalRefund,
        reason: `ຄືນເງິນ ${refundNumber}: ${reason_note || reason}`,
        reference_type: "refund",
        reference_id: refund.refund_id,
        performed_by: user_id,
      }, { transaction: t });
    }

    // 11. ⭐ Deduct customer points proportionally
    if (sale.customer_id && pointsDeducted > 0) {
      await Customer.decrement("points", {
        by: pointsDeducted,
        where: { customer_id: sale.customer_id },
        transaction: t,
      });
    }

    await t.commit();

    // 12. Return full refund with details
    return await getRefundById(refund.refund_id);

  } catch (error) {
    await t.rollback();
    throw error;
  }
};

// ============================================
// Get refund by ID
// ============================================
export const getRefundById = async (refundId) => {
  return await Refund.findByPk(refundId, {
    include: [
      {
        model: RefundDetail,
        as: "details",
        include: [
          {
            model: ItemProduct,
            as: "product",
            attributes: ["item_product_id", "item_name", "item_code"]
          },
          {
            model: ItemPackType,
            as: "packType",
            attributes: ["item_pack_type_id", "item_pack_type_name"]
          },
          {
            model: Warehouse,
            as: "warehouse",
            attributes: ["warehouse_id", "warehouse_name"]
          },
        ],
      },
      {
        model: SaleItem,
        as: "sale",
        include: [
          {
            model: Customer,
            as: "customer",
            attributes: ["customer_id", "first_name", "last_name", "phone_number"]
          },
        ],
      },
      {
        model: Employee,
        as: "creator",
        attributes: ["employee_id", "first_name", "last_name"]
      },
      {
        model: Employee,
        as: "approver",
        attributes: ["employee_id", "first_name", "last_name"]
      },
    ],
  });
};

// ============================================
// List refunds with pagination and filters
// ============================================
export const getRefunds = async ({
  page = 1,
  limit = 20,
  status,
  reason,
  date_from,
  date_to,
  search,
}) => {
  const where = {};

  if (status) where.status = status;
  if (reason) where.reason = reason;

  if (date_from || date_to) {
    where.created_at = {};
    if (date_from) where.created_at[Op.gte] = new Date(date_from);
    if (date_to) where.created_at[Op.lte] = new Date(date_to);
  }

  if (search) {
    where[Op.or] = [
      { refund_number: { [Op.like]: `%${search}%` } },
      { sale_bill_number: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await Refund.findAndCountAll({
    where,
    include: [
      {
        model: SaleItem,
        as: "sale",
        attributes: ["sale_bill_number", "grand_total_price", "add_date"],
        include: [
          {
            model: Customer,
            as: "customer",
            attributes: ["first_name", "last_name"],
          },
        ],
      },
      {
        model: Employee,
        as: "creator",
        attributes: ["first_name", "last_name"],
      },
    ],
    order: [["created_at", "DESC"]],
    limit: parseInt(limit),
    offset: (parseInt(page) - 1) * parseInt(limit),
  });

  return {
    data: rows,
    pagination: {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / parseInt(limit)),
    },
  };
};

// ============================================
// Get refund statistics
// ============================================
export const getRefundStats = async ({ date_from, date_to } = {}) => {
  const where = {};

  if (date_from || date_to) {
    where.created_at = {};
    if (date_from) where.created_at[Op.gte] = new Date(date_from);
    if (date_to) where.created_at[Op.lte] = new Date(date_to);
  }

  const [total, totalAmount, byReason] = await Promise.all([
    Refund.count({ where }),
    Refund.sum("total_refund", { where }) || 0,
    Refund.findAll({
      where,
      attributes: [
        "reason",
        [sequelize.fn("COUNT", sequelize.col("refund_id")), "count"],
        [sequelize.fn("SUM", sequelize.col("total_refund")), "amount"],
      ],
      group: ["reason"],
      raw: true,
    }),
  ]);

  return {
    total_refunds: total,
    total_amount: totalAmount,
    by_reason: byReason,
  };
};