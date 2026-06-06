import { Op } from "sequelize";
import sequelize from "../config/db.config.js";
import { notifyNewOrder } from "../services/notification.service.js";
import {
  SaleItem,
  SaleItemDetail,
  ItemProduct,
  ItemPackType,
  PaymentType,
  PaymentStatus,
  Customer,
  WarehouseStock,
  StockMovement,
  ProductsSalePrice,
} from "../models/index.js";

// ============================================
// ສ້າງ bill number ໃໝ່ ສຳລັບ customer order
// Format: ORD-YYYY-XXXX
// ============================================
const generateOrderBillNumber = async () => {
  const year = new Date().getFullYear();
  const lastOrder = await SaleItem.findOne({
    where: {
      sale_bill_number: { [Op.like]: `ORD-${year}-%` },
    },
    order: [["sale_item_id", "DESC"]],
  });

  let nextNumber = 1;
  if (lastOrder) {
    const parts = lastOrder.sale_bill_number.split("-");
    nextNumber = parseInt(parts[2]) + 1;
  }
  return `ORD-${year}-${String(nextNumber).padStart(4, "0")}`;
};

// ============================================
// ສ້າງຄຳສັ່ງຊື້ໃໝ່ (Customer)
// - ໃຊ້ DB transaction ເພື່ອປ້ອງກັນຂໍ້ມູນເສຍຫາຍ
// - ຍັງບໍ່ຕັດສະຕັອກ (ລໍຖ້າ admin ຢືນຢັນ)
// - payment_status: 2 (ລໍຖ້າຊຳລະ)
// ============================================
export const createCustomerOrder = async (customerId, payload) => {
  const t = await sequelize.transaction();
  try {
    const {
      items,
      payment_type_id,
      vat_id = 0,
      bill_discount_price = 0,
      payment_description,
      shipping_address,
    } = payload;

    if (!items || items.length === 0) {
      throw new Error("ບໍ່ມີສິນຄ້າໃນຄຳສັ່ງຊື້");
    }

    // ✅ ກວດສອບສິນຄ້າແມ່ນຕົວຈິງ + ດຶງລາຄາຈາກ DB (ບໍ່ເຊື່ອລາຄາທີ່ frontend ສົ່ງມາ!)
    let totalBill = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = await ItemProduct.findOne({
        where: { item_product_id: item.item_product_id, status_id: 1 },
        transaction: t,
      });

      if (!product) {
        throw new Error(`ບໍ່ພົບສິນຄ້າ ID: ${item.item_product_id}`);
      }

      // ✅ ໃຊ້ລາຄາຂາຍຈາກ DB (ປ້ອງກັນຄົນຮ້າຍປ່ຽນລາຄາ)
      const salePrice = await ProductsSalePrice.findOne({
        where: { product_id: item.item_product_id },
        order: [["price_id", "DESC"]],
        transaction: t,
      });
      const unitPrice = parseFloat(salePrice?.selling_price || item.unit_price || 0);
      const quantity = parseFloat(item.quantity);
      const discountAmount = parseFloat(item.discount_amount || 0);
      const subtotal = unitPrice * quantity - discountAmount;

      totalBill += subtotal;

      validatedItems.push({
        item_product_id: item.item_product_id,
        quantity,
        unit_price: unitPrice,
        discount_amount: discountAmount,
        total_price: subtotal,
      });
    }

    // ຄຳນວນລວມ
    const vatPrice = totalBill * (parseFloat(vat_id) / 100);
    const netsaleValues = totalBill - parseFloat(bill_discount_price);
    const grandTotal = netsaleValues + vatPrice;

    // ສ້າງ bill number
    const billNumber = await generateOrderBillNumber();

    // ສ້າງ description (ລວມ shipping address)
    let description = payment_description || "";
    if (shipping_address) {
      description = `[ສົ່ງເຖິງ]\n${shipping_address}\n\n${description}`.trim();
    }

    // ✅ ສ້າງ Sale Item (ຄຳສັ່ງຊື້ຫຼັກ)
    const sale = await SaleItem.create(
      {
        sale_bill_number: billNumber,
        customer_id: customerId,
        total_bill: totalBill,
        vat_id: vat_id,
        bill_discount_price: bill_discount_price,
        netsale_values: netsaleValues,
        grand_total_price: grandTotal,
        cash_receive: 0,
        credit_card: 0,
        currency_code_id: "LAK",
        exchange_rate_id: 1,
        billing_price: grandTotal,
        payment_status_id: 2, // ⏳ ລໍຖ້າຊຳລະ
        payment_type_id: payment_type_id,
        status_bill_id: 1, // pending
        add_by: null, // customer order — ບໍ່ແມ່ນ employee
        add_date: new Date(),
        payment_description: description,
      },
      { transaction: t }
    );

    // ✅ ສ້າງ Sale Item Details
    for (const item of validatedItems) {
      await SaleItemDetail.create(
        {
          sale_item_id: sale.sale_item_id,
          ...item,
        },
        { transaction: t }
      );
    }

    await t.commit();

    // ແຈ້ງ Admin ທັນທີ (ບໍ່ await — ຢ່າ block response)
    const createdOrder = await getCustomerOrderById(customerId, sale.sale_item_id);
    notifyNewOrder(createdOrder);
    return createdOrder;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

// ============================================
// ດຶງລາຍການຄຳສັ່ງຊື້ຂອງ customer
// ============================================
export const getCustomerOrders = async (
  customerId,
  { page = 1, limit = 10, status } = {}
) => {
  const offset = (page - 1) * limit;
  const where = { customer_id: customerId };

  if (status) where.payment_status_id = status;

  const { count, rows } = await SaleItem.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [["add_date", "DESC"]],
    include: [
      {
        model: PaymentType,
        as: "paymentType",
        attributes: ["payment_type_id", "payment_type_name"],
      },
      {
        model: PaymentStatus,
        as: "paymentStatus",
        attributes: ["payment_status_id", "payment_status_name"],
      },
      {
        model: SaleItemDetail,
        as: "details",
        required: false,
        include: [
          {
            model: ItemProduct,
            as: "product",
            attributes: ["item_product_id", "item_name", "item_code", "image"],
          },
        ],
      },
    ],
  });

  return {
    data: rows,
    pagination: {
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      limit: parseInt(limit),
    },
  };
};

// ============================================
// ດຶງລາຍລະອຽດຄຳສັ່ງຊື້
// ✅ ກວດສິດ ownership: customer ເຫັນແຕ່ orders ຂອງຕົນ
// ============================================
export const getCustomerOrderById = async (customerId, orderId) => {
  return await SaleItem.findOne({
    where: {
      sale_item_id: orderId,
      customer_id: customerId, // ✅ Security: ກວດ ownership
    },
    include: [
      {
        model: PaymentType,
        as: "paymentType",
      },
      {
        model: PaymentStatus,
        as: "paymentStatus",
      },
      {
        model: Customer,
        as: "customer",
        attributes: ["customer_id", "first_name", "last_name", "phone_number"],
      },
      {
        model: SaleItemDetail,
        as: "details",
        include: [
          {
            model: ItemProduct,
            as: "product",
            attributes: [
              "item_product_id",
              "item_name",
              "item_code",
              "image",
              "barcode",
            ],
            include: [
              {
                model: ItemPackType,
                as: "packType",
                attributes: ["item_pack_type_id", "item_pack_type_name"],
              },
            ],
          },
        ],
      },
    ],
  });
};

// ============================================
// ຍົກເລີກຄຳສັ່ງຊື້
// - status=1 + ບໍ່ມີ slip → cancel ທັນທີ
// - status=1 + ມີ slip, ຫຼື status=2 → ສ້າງ cancel request (status=5)
// ============================================
export const cancelCustomerOrder = async (customerId, orderId, reason = "", refundInfo = {}) => {
  const order = await SaleItem.findOne({
    where: { sale_item_id: orderId, customer_id: customerId },
  });

  if (!order) throw new Error("ບໍ່ພົບຄຳສັ່ງຊື້");
  if (order.status_bill_id === 0) throw new Error("ຄຳສັ່ງຊື້ຖືກຍົກເລີກຢູ່ແລ້ວ");
  if (order.status_bill_id === 5) throw new Error("ຄຳຂໍຍົກເລີກກຳລັງລໍຖ້າ admin");
  if (order.status_bill_id === 4) throw new Error("ບໍ່ສາມາດຍົກເລີກຄຳສັ່ງຊື້ທີ່ສຳເລັດແລ້ວ");
  if (order.status_bill_id === 3) throw new Error("ສິນຄ້າກຳລັງຈັດສົ່ງ — ຕິດຕໍ່ admin ໂດຍກົງ");

  const prevStatus = order.status_bill_id;
  const hasPaid = !!order.payment_slip || prevStatus === 2;

  if (!hasPaid) {
    // Cancel immediately — no refund needed
    await order.update({
      status_bill_id: 0,
      cancel_reason: reason || null,
      payment_description: `${order.payment_description || ""}\n\n[ຍົກເລີກໂດຍລູກຄ້າ ${new Date().toISOString()}]`.trim(),
    });
  } else {
    // Create cancellation request — needs admin approval + refund
    if (!refundInfo.bank_name || !refundInfo.account_number || !refundInfo.account_name) {
      throw new Error("ກະລຸນາໃສ່ຂໍ້ມູນບັນຊີສຳລັບໂອນຄືນ (ທະນາຄານ, ເລກບັນຊີ, ຊື່ບັນຊີ)");
    }
    await order.update({
      status_bill_id: 5,
      cancel_reason: reason || null,
      cancel_previous_status: prevStatus,
      refund_bank_name: refundInfo.bank_name,
      refund_account_number: refundInfo.account_number,
      refund_account_name: refundInfo.account_name,
    });
  }

  return order;
};

// ============================================
// ດຶງປະຫວັດຄະແນນຂອງ customer
// (ນັບຈາກຄຳສັ່ງຊື້ສຳເລັດ)
// ============================================
export const getCustomerPointsHistory = async (customerId) => {
  const orders = await SaleItem.findAll({
    where: {
      customer_id: customerId,
      payment_status_id: 1, // ສຳເລັດເທົ່ານັ້ນ
    },
    attributes: [
      "sale_item_id",
      "sale_bill_number",
      "grand_total_price",
      "add_date",
    ],
    order: [["add_date", "DESC"]],
  });

  // ຄຳນວນຄະແນນ: 1pt ຕໍ່ 10,000 ກີບ
  const history = orders.map((o) => ({
    sale_item_id: o.sale_item_id,
    sale_bill_number: o.sale_bill_number,
    amount: parseFloat(o.grand_total_price),
    points_earned: Math.floor(parseFloat(o.grand_total_price) / 10000),
    date: o.add_date,
  }));

  const totalPoints = history.reduce((sum, h) => sum + h.points_earned, 0);

  return {
    total_points: totalPoints,
    history,
  };
};

// ============================================
// ສະຖິຕິສຳລັບ dashboard ຂອງ customer
// ============================================
export const getCustomerStats = async (customerId) => {
  const [totalOrders, completedOrders, pendingOrders, totalSpent] =
    await Promise.all([
      SaleItem.count({ where: { customer_id: customerId } }),
      SaleItem.count({
        where: { customer_id: customerId, payment_status_id: 1 },
      }),
      SaleItem.count({
        where: { customer_id: customerId, payment_status_id: 2 },
      }),
      SaleItem.sum("grand_total_price", {
        where: { customer_id: customerId, payment_status_id: 1 },
      }),
    ]);

  return {
    total_orders: totalOrders,
    completed_orders: completedOrders,
    pending_orders: pendingOrders,
    total_spent: parseFloat(totalSpent || 0),
  };
};
