import TelegramBot from "node-telegram-bot-api";

// ============================================
// Singleton bot instance
// ============================================
let bot = null;

function getBot() {
  if (bot) return bot;
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  bot = new TelegramBot(token, { polling: false });
  return bot;
}

async function send(chatId, text) {
  const b = getBot();
  if (!b) {
    console.warn("⚠️  Telegram ຍັງບໍ່ໄດ້ config (TELEGRAM_BOT_TOKEN)");
    return;
  }
  const target = chatId || process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (!target) return;
  try {
    await b.sendMessage(target, text, { parse_mode: "HTML" });
  } catch (err) {
    console.error("❌ Telegram send error:", err.message);
  }
}

// ============================================
// Notification helpers
// ============================================

/** ຄຳສັ່ງຊື້ໃໝ່ຈາກລູກຄ້າ */
export async function notifyNewOrderTelegram(order) {
  const msg =
    `🛒 <b>ຄຳສັ່ງຊື້ໃໝ່!</b>\n` +
    `ເລກ: <code>${order.sale_bill_number}</code>\n` +
    `ລູກຄ້າ: ${order.customer?.first_name || "-"} ${order.customer?.last_name || ""}\n` +
    `ຍອດ: <b>${Number(order.grand_total_price).toLocaleString()} ກີບ</b>\n` +
    `⏱ ${new Date().toLocaleString("lo-LA")}`;
  await send(null, msg);
}

/** ສົ່ງສຳເລັດ */
export async function notifyOrderDeliveredTelegram(order) {
  const msg =
    `✅ <b>ສົ່ງສຳເລັດ</b>\n` +
    `ເລກ: <code>${order.sale_bill_number}</code>\n` +
    `ຍອດ: ${Number(order.grand_total_price).toLocaleString()} ກີບ`;
  await send(null, msg);
}

/** ຍົກເລີກ */
export async function notifyOrderCancelledTelegram(order, reason) {
  const msg =
    `❌ <b>ຍົກເລີກຄຳສັ່ງຊື້</b>\n` +
    `ເລກ: <code>${order.sale_bill_number}</code>\n` +
    (reason ? `ເຫດຜົນ: ${reason}` : "");
  await send(null, msg);
}

/** Stock ໃກ້ໝົດ */
export async function notifyLowStockTelegram(product, quantity) {
  const msg =
    `⚠️ <b>ສິນຄ້າໃກ້ໝົດ!</b>\n` +
    `ສິນຄ້າ: ${product.item_name}\n` +
    `ຄົງເຫຼືອ: <b>${quantity}</b>`;
  await send(null, msg);
}

/** ສິນຄ້າໃກ້ໝົດອາຍຸ */
export async function notifyExpiringProductsTelegram(products) {
  if (!products || products.length === 0) return;

  let msg = `📅 <b>Expiry Alert - ສິນຄ້າໃກ້ໝົດອາຍຸ</b>\n\n`;
  msg += `ມີ ${products.length} ລາຍການໃກ້ໝົດອາຍຸ:\n\n`;

  // Show first 10 products
  products.slice(0, 10).forEach((p, i) => {
    const expiryDate = new Date(p.expiry_date);
    const today = new Date();
    const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

    const urgencyIcon = daysLeft <= 3 ? "🔴" : daysLeft <= 7 ? "🟠" : "🟡";

    msg += `${urgencyIcon} <b>${p.product?.item_name || 'Unknown'}</b>\n`;
    msg += `   ຄັງ: ${p.warehouse?.warehouse_name || 'N/A'}\n`;
    msg += `   ໝົດອາຍຸ: ${expiryDate.toLocaleDateString('lo-LA')}\n`;
    msg += `   ເຫຼືອ: <b>${daysLeft} ມື້</b>\n`;
    msg += `   ຈຳນວນ: ${Number(p.total_quantity || 0).toLocaleString()}\n\n`;
  });

  if (products.length > 10) {
    msg += `\n...ແລະອີກ ${products.length - 10} ລາຍການ`;
  }

  msg += `\n⚠️ ກະລຸນາກວດສອບໃນລະບົບ`;

  await send(null, msg);
}

/** ລາຍງານປະຈຳວັນ */
export async function notifyDailySummaryTelegram(summaryData) {
  if (!summaryData?.summary) return;

  const s = summaryData.summary;
  const today = new Date().toLocaleDateString('lo-LA');

  let msg = `📊 <b>Daily Summary - ${today}</b>\n\n`;

  // Sales summary
  if (s.total_bills || s.total_sales) {
    msg += `💰 <b>ຍອດຂາຍ:</b>\n`;
    msg += `   ບິນທັງໝົດ: <b>${s.total_bills || 0}</b>\n`;
    msg += `   ຍອດເງິນ: <b>${Number(s.total_sales || 0).toLocaleString()} ກີບ</b>\n\n`;
  }

  // Top products
  if (summaryData.topProducts?.length > 0) {
    msg += `🔥 <b>ສິນຄ້າຂາຍດີ:</b>\n`;
    summaryData.topProducts.slice(0, 5).forEach((p, i) => {
      msg += `   ${i + 1}. ${p.item_name} (${p.quantity || 0})\n`;
    });
    msg += `\n`;
  }

  // Employee performance
  if (summaryData.topEmployees?.length > 0) {
    msg += `👨‍💼 <b>ພະນັກງານຂາຍດີ:</b>\n`;
    summaryData.topEmployees.slice(0, 3).forEach((e, i) => {
      msg += `   ${i + 1}. ${e.first_name} ${e.last_name} (${Number(e.total_sales || 0).toLocaleString()} ກີບ)\n`;
    });
    msg += `\n`;
  }

  msg += `📅 ສ້າງເມື່ອ: ${new Date().toLocaleString('lo-LA')}`;

  await send(null, msg);
}

/** ລາຍງານ Shift ປິດ */
export async function notifyShiftClosedTelegram(floatData) {
  const diff = Number(floatData.difference || 0);
  const msg =
    `📊 <b>Shift #${floatData.float_id} ປິດແລ້ວ</b>\n` +
    `ຍອດຂາຍ: ${Number(floatData.summary?.total_sales || 0).toLocaleString()} ກີບ\n` +
    `ຕ່າງ: ${diff >= 0 ? "+" : ""}${diff.toLocaleString()} ກີບ`;
  await send(null, msg);
}

/** ສົ່ງຂໍ້ຄວາມທົ່ວໄປ */
export async function sendMessage(chatId, text) {
  await send(chatId, text);
}

/** ສົ່ງຫາ chatId ສະເພາະ (ລູກຄ້າ) */
export async function sendToCustomer(chatId, text) {
  await send(chatId, text);
}
