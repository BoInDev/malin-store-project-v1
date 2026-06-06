import { Op, fn, col } from "sequelize";
import db from "../models/index.js";
import {
  notifyOrderStatusChange,
} from "../services/notification.service.js";
import { EVENTS } from "../sockets/events.js";

const {
  SaleItem,
  SaleItemDetail,
  ItemProduct,
  ItemPackType,
  Customer,
  Employee,
  PaymentType,
  PaymentStatus,
  WarehouseStock,
  StockMovement,
} = db;

const detailInclude = [
  {
    model: SaleItemDetail,
    as: "details",
    include: [
      {
        model: ItemProduct,
        as: "product",
        attributes: ["item_product_id", "item_name", "item_code", "image"],
        include: [{ model: ItemPackType, as: "packType", attributes: ["item_pack_type_id", "item_pack_type_name"] }],
      },
    ],
  },
];

const listInclude = [
  { model: Customer, as: "customer", attributes: ["customer_id", "first_name", "last_name", "phone_number"] },
  { model: Employee, as: "employee", attributes: ["employee_id", "first_name", "last_name"] },
  { model: PaymentType, as: "paymentType" },
  { model: PaymentStatus, as: "paymentStatus" },
];

const fullInclude = [
  ...listInclude,
  ...detailInclude,
];

// ============================================
// getCustomerOrders — Admin ດຶງ orders ທັງໝົດ
// ============================================
export const getCustomerOrders = async ({
  limit,
  offset,
  status_bill_id,
  payment_status_id,
  customer_id,
  date_from,
  date_to,
  search,
}) => {
  const andConditions = [{ sale_bill_number: { [Op.like]: "ORD-%" } }];

  if (search) andConditions.push({ sale_bill_number: { [Op.like]: `%${search}%` } });
  if (customer_id) andConditions.push({ customer_id });
  if (status_bill_id !== null && status_bill_id !== undefined) andConditions.push({ status_bill_id });
  if (payment_status_id !== null && payment_status_id !== undefined) andConditions.push({ payment_status_id });

  if (date_from || date_to) {
    const dateFilter = {};
    if (date_from) dateFilter[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to);
      end.setHours(23, 59, 59, 999);
      dateFilter[Op.lte] = end;
    }
    andConditions.push({ add_date: dateFilter });
  }

  return await SaleItem.findAndCountAll({
    where: { [Op.and]: andConditions },
    limit,
    offset,
    order: [["add_date", "DESC"]],
    include: listInclude,
    distinct: true,
  });
};

// ============================================
// getOrderById — ລາຍລະອຽດເຕັມ (ບໍ່ກວດ ownership)
// ============================================
export const getOrderById = async (orderId) => {
  return await SaleItem.findOne({
    where: {
      sale_item_id: orderId,
      sale_bill_number: { [Op.like]: "ORD-%" },
    },
    include: fullInclude,
  });
};

// ============================================
// confirmOrder — Admin ຢືນຢັນ + ຕັດ stock
// ============================================
export const confirmOrder = async (orderId, employeeId, warehouseId) => {
  const t = await db.sequelize.transaction();
  try {
    const order = await SaleItem.findOne({
      where: { sale_item_id: orderId, sale_bill_number: { [Op.like]: "ORD-%" } },
      include: detailInclude,
      transaction: t,
      lock: true,
    });

    if (!order) throw { status: 404, message: "ບໍ່ພົບຄຳສັ່ງຊື້" };
    if (order.status_bill_id !== 1) throw { status: 400, message: "ສາມາດຢືນຢັນໄດ້ສະເພາະ order ທີ່ລໍຖ້າ" };
    if (order.payment_status_id !== 2) throw { status: 400, message: "Order ນີ້ໄດ້ຊຳລະແລ້ວ" };

    // ກວດ stock ທຸກລາຍການກ່ອນ
    for (const detail of order.details) {
      const stock = await WarehouseStock.findOne({
        where: { warehouse_id: warehouseId, product_id: detail.item_product_id },
        transaction: t,
        lock: true,
      });
      const available = stock ? parseFloat(stock.total_quantity) : 0;
      if (available < parseFloat(detail.quantity)) {
        throw {
          status: 400,
          message: `ສິນຄ້າ "${detail.product?.item_name}" ສະຕັອກບໍ່ພຽງພໍ (ມີ ${available})`,
        };
      }
    }

    // ຕັດ stock + ສ້າງ movement
    for (const detail of order.details) {
      const stock = await WarehouseStock.findOne({
        where: { warehouse_id: warehouseId, product_id: detail.item_product_id },
        transaction: t,
        lock: true,
      });
      const newQty = parseFloat(stock.total_quantity) - parseFloat(detail.quantity);

      await WarehouseStock.update(
        { total_quantity: newQty },
        { where: { stock_id: stock.stock_id }, transaction: t }
      );

      await StockMovement.create(
        {
          product_id: detail.item_product_id,
          branch_id: 1,
          movement_type_id: 2,
          reference_id: orderId,
          quantity_change: -parseFloat(detail.quantity),
          balance_after: newQty,
          employee_id: employeeId,
          description: `ຂາຍ ${order.sale_bill_number}|wh:${warehouseId}`,
        },
        { transaction: t }
      );
    }

    // ອັບເດດ status
    await SaleItem.update(
      {
        status_bill_id: 2,
        payment_by: employeeId,
        payment_date: new Date(),
      },
      { where: { sale_item_id: orderId }, transaction: t }
    );

    await t.commit();
    const confirmed = await getOrderById(orderId);
    notifyOrderStatusChange(EVENTS.ORDER_CONFIRMED, confirmed);
    return confirmed;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================
// shipOrder — ປ່ຽນ status → 3 (ກຳລັງສົ່ງ)
// ============================================
export const shipOrder = async (orderId, employeeId) => {
  const order = await SaleItem.findOne({
    where: { sale_item_id: orderId, sale_bill_number: { [Op.like]: "ORD-%" } },
  });

  if (!order) throw { status: 404, message: "ບໍ່ພົບຄຳສັ່ງຊື້" };
  if (order.status_bill_id !== 2) throw { status: 400, message: "ສາມາດສົ່ງໄດ້ສະເພາະ order ທີ່ຢືນຢັນແລ້ວ" };

  await SaleItem.update(
    { status_bill_id: 3, payment_by: employeeId },
    { where: { sale_item_id: orderId } }
  );

  const shipped = await getOrderById(orderId);
  notifyOrderStatusChange(EVENTS.ORDER_SHIPPING, shipped);
  return shipped;
};

// ============================================
// deliverOrder — ສົ່ງສຳເລັດ, ຊຳລະ, ເພີ່ມ points
// ============================================
export const deliverOrder = async (orderId, employeeId) => {
  const t = await db.sequelize.transaction();
  try {
    const order = await SaleItem.findOne({
      where: { sale_item_id: orderId, sale_bill_number: { [Op.like]: "ORD-%" } },
      transaction: t,
      lock: true,
    });

    if (!order) throw { status: 404, message: "ບໍ່ພົບຄຳສັ່ງຊື້" };
    if (order.status_bill_id !== 3) throw { status: 400, message: "ສາມາດສຳເລັດໄດ້ສະເພາະ order ທີ່ກຳລັງສົ່ງ" };

    await SaleItem.update(
      {
        status_bill_id: 4,
        payment_status_id: 1,
        payment_by: employeeId,
        payment_date: new Date(),
      },
      { where: { sale_item_id: orderId }, transaction: t }
    );

    // ເພີ່ມ customer points (1 pt ຕໍ່ 10,000 ກີບ)
    if (order.customer_id) {
      const points = Math.floor(parseFloat(order.grand_total_price) / 10000);
      if (points > 0) {
        await db.Customer.increment("points", {
          by: points,
          where: { customer_id: order.customer_id },
          transaction: t,
        });
      }
    }

    await t.commit();
    const delivered = await getOrderById(orderId);
    notifyOrderStatusChange(EVENTS.ORDER_DELIVERED, delivered);
    return delivered;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================
// cancelOrderByAdmin — Admin ຍົກເລີກ + ຄືນ stock
// ============================================
export const cancelOrderByAdmin = async (orderId, employeeId, reason) => {
  const t = await db.sequelize.transaction();
  try {
    const order = await SaleItem.findOne({
      where: { sale_item_id: orderId, sale_bill_number: { [Op.like]: "ORD-%" } },
      include: detailInclude,
      transaction: t,
      lock: true,
    });

    if (!order) throw { status: 404, message: "ບໍ່ພົບຄຳສັ່ງຊື້" };
    if (order.status_bill_id === 0) throw { status: 400, message: "ຄຳສັ່ງຊື້ຖືກຍົກເລີກຢູ່ແລ້ວ" };
    if (order.status_bill_id === 4) throw { status: 400, message: "ບໍ່ສາມາດຍົກເລີກຄຳສັ່ງຊື້ທີ່ສົ່ງສຳເລັດແລ້ວ" };

    // ຖ້າ confirmed (2) ຫຼື shipping (3) → ຄືນ stock
    if (order.status_bill_id === 2 || order.status_bill_id === 3) {
      const movements = await StockMovement.findAll({
        where: {
          reference_id: orderId,
          movement_type_id: 2,
        },
        transaction: t,
      });

      for (const mv of movements) {
        const match = mv.description?.match(/\|wh:(\d+)/);
        if (!match) continue;

        const warehouseId = parseInt(match[1]);
        const returnQty = Math.abs(parseFloat(mv.quantity_change));

        const stock = await WarehouseStock.findOne({
          where: { warehouse_id: warehouseId, product_id: mv.product_id },
          transaction: t,
          lock: true,
        });

        if (stock) {
          const newQty = parseFloat(stock.total_quantity) + returnQty;
          await WarehouseStock.update(
            { total_quantity: newQty },
            { where: { stock_id: stock.stock_id }, transaction: t }
          );

          await StockMovement.create(
            {
              product_id: mv.product_id,
              branch_id: mv.branch_id,
              movement_type_id: 1,
              reference_id: orderId,
              quantity_change: returnQty,
              balance_after: newQty,
              employee_id: employeeId,
              description: `ຍົກເລີກ ${order.sale_bill_number}|wh:${warehouseId}`,
            },
            { transaction: t }
          );
        }
      }

      // ຄືນ points ຖ້າ delivered (ໃນ case ນີ້ status 4 ຖືກ block ຂ້າງເທິງ, ແຕ່ guard ໄວ້)
    }

    const cancelNote = `[ຍົກເລີກໂດຍ Admin ${new Date().toISOString()}]${reason ? `\nເຫດຜົນ: ${reason}` : ""}`;
    const currentDesc = order.payment_description || "";
    await SaleItem.update(
      {
        status_bill_id: 0,
        payment_description: currentDesc ? `${currentDesc}\n\n${cancelNote}` : cancelNote,
      },
      { where: { sale_item_id: orderId }, transaction: t }
    );

    await t.commit();
    const cancelled = await getOrderById(orderId);
    notifyOrderStatusChange(EVENTS.ORDER_CANCELLED, cancelled);
    return cancelled;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================
// approveCancelRequest — Admin ອະນຸຍາດຄຳຂໍຍົກເລີກ
// ============================================
export const approveCancelRequest = async (orderId, employeeId) => {
  const t = await db.sequelize.transaction();
  try {
    const order = await SaleItem.findOne({
      where: { sale_item_id: orderId, sale_bill_number: { [Op.like]: "ORD-%" } },
      include: detailInclude,
      transaction: t,
      lock: true,
    });

    if (!order) throw { status: 404, message: "ບໍ່ພົບຄຳສັ່ງຊື້" };
    if (order.status_bill_id !== 5) throw { status: 400, message: "Order ນີ້ບໍ່ໄດ້ຂໍຍົກເລີກ" };

    // ຖ້າ confirmed ກ່ອນໜ້ານີ້ → ຄືນ stock
    if (order.cancel_previous_status === 2) {
      const movements = await StockMovement.findAll({
        where: { reference_id: orderId, movement_type_id: 2 },
        transaction: t,
      });

      for (const mv of movements) {
        const match = mv.description?.match(/\|wh:(\d+)/);
        if (!match) continue;
        const warehouseId = parseInt(match[1]);
        const returnQty = Math.abs(parseFloat(mv.quantity_change));
        const stock = await WarehouseStock.findOne({
          where: { warehouse_id: warehouseId, product_id: mv.product_id },
          transaction: t,
          lock: true,
        });
        if (stock) {
          const newQty = parseFloat(stock.total_quantity) + returnQty;
          await WarehouseStock.update(
            { total_quantity: newQty },
            { where: { stock_id: stock.stock_id }, transaction: t }
          );
          await StockMovement.create(
            {
              product_id: mv.product_id,
              branch_id: mv.branch_id,
              movement_type_id: 1,
              reference_id: orderId,
              quantity_change: returnQty,
              balance_after: newQty,
              employee_id: employeeId,
              description: `ຄືນ (ຍົກເລີກ) ${order.sale_bill_number}|wh:${warehouseId}`,
            },
            { transaction: t }
          );
        }
      }
    }

    await SaleItem.update(
      {
        status_bill_id: 0,
        refund_status: "pending",
        payment_by: employeeId,
      },
      { where: { sale_item_id: orderId }, transaction: t }
    );

    await t.commit();
    const updated = await getOrderById(orderId);
    notifyOrderStatusChange(EVENTS.ORDER_CANCELLED, updated);
    return updated;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ============================================
// rejectCancelRequest — Admin ປະຕິເສດຄຳຂໍຍົກເລີກ
// ============================================
export const rejectCancelRequest = async (orderId, employeeId) => {
  const order = await SaleItem.findOne({
    where: { sale_item_id: orderId, sale_bill_number: { [Op.like]: "ORD-%" } },
  });

  if (!order) throw { status: 404, message: "ບໍ່ພົບຄຳສັ່ງຊື້" };
  if (order.status_bill_id !== 5) throw { status: 400, message: "Order ນີ້ບໍ່ໄດ້ຂໍຍົກເລີກ" };

  await SaleItem.update(
    {
      status_bill_id: order.cancel_previous_status || 1,
      cancel_reason: null,
      cancel_previous_status: null,
      payment_by: employeeId,
    },
    { where: { sale_item_id: orderId } }
  );

  return getOrderById(orderId);
};

// ============================================
// markRefunded — Admin ໂອນເງິນຄືນລູກຄ້າແລ້ວ
// ============================================
export const markRefunded = async (orderId, employeeId) => {
  const order = await SaleItem.findOne({
    where: { sale_item_id: orderId, sale_bill_number: { [Op.like]: "ORD-%" } },
  });

  if (!order) throw { status: 404, message: "ບໍ່ພົບຄຳສັ່ງຊື້" };
  if (order.refund_status !== "pending") throw { status: 400, message: "ບໍ່ມີຄຳຂໍ refund ທີ່ລໍຖ້າ" };

  await SaleItem.update(
    { refund_status: "done", payment_by: employeeId },
    { where: { sale_item_id: orderId } }
  );

  return getOrderById(orderId);
};

// ============================================
// getOrderStats — ສະຖິຕິ orders
// ============================================
export const getOrderStats = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  weekAgo.setHours(0, 0, 0, 0);

  const base = { sale_bill_number: { [Op.like]: "ORD-%" } };

  const [pending, confirmed, shipping, delivered, cancelled, cancelRequest, todayData, weekData] = await Promise.all([
    SaleItem.count({ where: { ...base, status_bill_id: 1 } }),
    SaleItem.count({ where: { ...base, status_bill_id: 2 } }),
    SaleItem.count({ where: { ...base, status_bill_id: 3 } }),
    SaleItem.count({ where: { ...base, status_bill_id: 4 } }),
    SaleItem.count({ where: { ...base, status_bill_id: 0 } }),
    SaleItem.count({ where: { ...base, status_bill_id: 5 } }),
    SaleItem.findOne({
      where: { ...base, add_date: { [Op.between]: [today, todayEnd] } },
      attributes: [
        [fn("COUNT", col("sale_item_id")), "count"],
        [fn("SUM", col("grand_total_price")), "revenue"],
      ],
      raw: true,
    }),
    SaleItem.findOne({
      where: { ...base, add_date: { [Op.gte]: weekAgo } },
      attributes: [
        [fn("COUNT", col("sale_item_id")), "count"],
        [fn("SUM", col("grand_total_price")), "revenue"],
      ],
      raw: true,
    }),
  ]);

  return {
    pending_count: pending,
    confirmed_count: confirmed,
    shipping_count: shipping,
    delivered_count: delivered,
    cancelled_count: cancelled,
    cancel_request_count: cancelRequest,
    today_orders_count: parseInt(todayData?.count || 0),
    today_revenue: parseFloat(todayData?.revenue || 0),
    week_orders_count: parseInt(weekData?.count || 0),
    week_revenue: parseFloat(weekData?.revenue || 0),
  };
};
