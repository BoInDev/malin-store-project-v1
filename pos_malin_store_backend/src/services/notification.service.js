import { getIo } from "../sockets/socket.server.js";
import { EVENTS, ROOMS } from "../sockets/events.js";
import {
  sendOrderConfirmedEmail,
  sendOrderShippingEmail,
  sendOrderDeliveredEmail,
  sendOrderCancelledEmail,
} from "./email.service.js";
import {
  notifyNewOrderTelegram,
  notifyOrderDeliveredTelegram,
  notifyOrderCancelledTelegram,
  notifyLowStockTelegram,
  notifyExpiringProductsTelegram,
  notifyDailySummaryTelegram,
} from "./telegram.service.js";

// ============================================
// Helper — emit safely (ບໍ່ crash ຖ້າ socket ຍັງບໍ່ init)
// ============================================
const emit = (room, event, payload) => {
  try {
    const io = getIo();
    if (!io) return;
    io.to(room).emit(event, payload);
  } catch {
    // ບໍ່ block ຖ້າ socket fail
  }
};

// ============================================
// ແຈ້ງເຕືອນ Admin: ຄຳສັ່ງຊື້ໃໝ່ຈາກ Customer
// ============================================
export const notifyNewOrder = (order) => {
  emit(ROOMS.ADMIN, EVENTS.ORDER_NEW, {
    order_id: order.sale_item_id,
    bill_number: order.sale_bill_number,
    customer_id: order.customer_id,
    grand_total: order.grand_total_price,
    created_at: order.add_date,
  });
  notifyNewOrderTelegram(order).catch(() => {});
};

// ============================================
// ແຈ້ງ Customer + Admin: status ຂອງ order ປ່ຽນ
// event: ORDER_CONFIRMED | ORDER_SHIPPING | ORDER_DELIVERED | ORDER_CANCELLED
// ============================================
export const notifyOrderStatusChange = (event, order, extra = {}) => {
  const payload = {
    order_id: order.sale_item_id,
    bill_number: order.sale_bill_number,
    status_bill_id: order.status_bill_id,
    customer_id: order.customer_id,
  };
  emit(ROOMS.ADMIN, event, payload);
  if (order.customer_id) {
    emit(ROOMS.CUSTOMER(order.customer_id), event, payload);
  }

  // Email + Telegram (fire-and-forget)
  const email = order.customer?.email;
  if (event === EVENTS.ORDER_CONFIRMED) {
    if (email) sendOrderConfirmedEmail(email, order).catch(() => {});
  } else if (event === EVENTS.ORDER_SHIPPING) {
    if (email) sendOrderShippingEmail(email, order).catch(() => {});
  } else if (event === EVENTS.ORDER_DELIVERED) {
    if (email) sendOrderDeliveredEmail(email, order).catch(() => {});
    notifyOrderDeliveredTelegram(order).catch(() => {});
  } else if (event === EVENTS.ORDER_CANCELLED) {
    if (email) sendOrderCancelledEmail(email, order, extra.reason).catch(() => {});
    notifyOrderCancelledTelegram(order, extra.reason).catch(() => {});
  }
};

// ============================================
// ແຈ້ງ Admin: Stock ໃກ້ໝົດ
// ============================================
export const notifyLowStock = (product) => {
  emit(ROOMS.ADMIN, EVENTS.STOCK_LOW, {
    product_id: product.product_id || product.item_product_id,
    product_name: product.item_name,
    quantity: product.total_quantity,
  });
  notifyLowStockTelegram(product, product.total_quantity).catch(() => {});
};

// ============================================
// ແຈ້ງ Admin: ການຂາຍໃໝ່ (POS)
// ============================================
export const notifyNewSale = (sale) => {
  emit(ROOMS.ADMIN, EVENTS.SALE_NEW, {
    sale_id: sale.sale_item_id,
    bill_number: sale.sale_bill_number,
    grand_total: sale.grand_total_price,
    created_at: sale.add_date,
  });
};

// ============================================
// ແຈ້ງ Admin: ໃບເບີກສິນຄ້າໃໝ່
// ============================================
export const notifyNewRequest = (request) => {
  emit(ROOMS.ADMIN, EVENTS.REQUEST_NEW, {
    request_id: request.request_id,
    request_bill: request.request_bill,
    request_type: request.requestType?.request_type_name,
    request_by: request.request_by,
    created_at: request.request_date,
  });
};

// ============================================
// ແຈ້ງ Admin: ໃບເບີກໄດ້ຮັບການອະນຸມັດ/ປະຕິເສດ
// ============================================
export const notifyRequestStatusChange = (event, request) => {
  emit(ROOMS.ADMIN, event, {
    request_id: request.request_id,
    request_bill: request.request_bill,
    request_type: request.requestType?.request_type_name,
  });
};

// ============================================
// ແຈ້ງ Admin: ສິນຄ້າໃກ້ໝົດອາຍຸ (batch)
// ============================================
export const notifyExpiringProducts = (products) => {
  if (!products || products.length === 0) return;

  const criticalCount = products.filter(p => {
    const expiryDate = new Date(p.expiry_date);
    const today = new Date();
    const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
    return daysLeft <= 7;
  }).length;

  emit(ROOMS.ADMIN, "expiry:alert-batch", {
    total_count: products.length,
    critical_count: criticalCount, // <= 7 days
    products: products.slice(0, 20).map(p => {
      const expiryDate = new Date(p.expiry_date);
      const today = new Date();
      const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

      return {
        stock_id: p.stock_id || p.id,
        product_id: p.product?.item_product_id,
        product_name: p.product?.item_name,
        product_code: p.product?.item_code,
        warehouse_name: p.warehouse?.warehouse_name,
        expiry_date: p.expiry_date,
        days_left: daysLeft,
        quantity: parseFloat(p.total_quantity || 0),
        urgency: daysLeft <= 3 ? "critical" : daysLeft <= 7 ? "warning" : "info"
      };
    }),
    timestamp: new Date().toISOString(),
  });
};

// ============================================
// ແຈ້ງ Admin: ລາຍງານປະຈຳວັນ
// ============================================
export const notifyDailySummary = (summaryData) => {
  if (!summaryData?.summary) return;

  emit(ROOMS.ADMIN, "daily:summary", {
    date: new Date().toISOString().split('T')[0],
    sales: {
      total_bills: summaryData.summary.total_bills || 0,
      total_sales: parseFloat(summaryData.summary.total_sales || 0),
    },
    top_products: summaryData.topProducts?.slice(0, 10) || [],
    top_employees: summaryData.topEmployees?.slice(0, 5) || [],
    timestamp: new Date().toISOString(),
  });
};
