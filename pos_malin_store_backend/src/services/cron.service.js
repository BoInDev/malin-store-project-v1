import * as alertRepo from "../repositories/alert.repository.js";
import * as reportRepo from "../repositories/employeeReport.repository.js";
import * as notificationService from "./notification.service.js";
import * as telegramService from "./telegram.service.js";

// ============================================================
// Init cron jobs
// Called from server.js after DB connects
// Requires: npm install node-cron
// ============================================================
export const initCronJobs = async () => {
  let cron;
  try {
    cron = (await import("node-cron")).default;
  } catch {
    console.warn("⚠️  node-cron ຍັງບໍ່ໄດ້ install. Run: npm install node-cron");
    return;
  }

  // ── ທຸກໆ ຊມ: ກວດ low stock ──────────────────────────────
  cron.schedule("0 * * * *", async () => {
    try {
      const lowStock = await alertRepo.getLowStockProducts();
      if (lowStock.length > 0) {
        console.log(`📦 [CRON] Low stock alert: ${lowStock.length} items`);

        // Notify each product via Socket.io + Telegram
        for (const product of lowStock.slice(0, 10)) { // Limit to first 10
          // Socket notification to admin
          notificationService.notifyLowStock(product);

          // Telegram notification
          await telegramService.notifyLowStockTelegram(product, product.total_quantity);
        }

        // If more than 10, send summary telegram
        if (lowStock.length > 10) {
          const summary = `⚠️ <b>Low Stock Summary</b>\n\nTotal: ${lowStock.length} items need attention\nShowing first 10 in individual alerts.\n\nPlease check inventory dashboard.`;
          await telegramService.sendMessage(null, summary);
        }

        console.log(`✅ [CRON] Low stock notifications sent for ${Math.min(lowStock.length, 10)} items`);
      }
    } catch (e) {
      console.error("[CRON] Low stock check failed:", e.message);
    }
  });

  // ── ທຸກໆ ມື້ 09:00: ກວດ expiring products ───────────────
  cron.schedule("0 9 * * *", async () => {
    try {
      const expiring = await alertRepo.getExpiringProducts(30);
      if (expiring.length > 0) {
        console.log(`⏰ [CRON] Expiring soon: ${expiring.length} items`);

        // Socket notification to admin
        notificationService.notifyExpiringProducts(expiring);

        // Telegram notification
        await telegramService.notifyExpiringProductsTelegram(expiring);

        console.log(`✅ [CRON] Expiring products notifications sent for ${expiring.length} items`);
      } else {
        console.log(`✅ [CRON] No expiring products found`);
      }
    } catch (e) {
      console.error("[CRON] Expiring check failed:", e.message);
    }
  });

  // ── ທຸກໆ ມື້ 18:00: Daily summary ───────────────────────
  cron.schedule("0 18 * * *", async () => {
    try {
      const summary = await reportRepo.getDailySummary({ date: new Date() });
      console.log(`📊 [CRON] Daily summary: ${summary.summary?.total_bills} bills, ${summary.summary?.total_sales} LAK`);

      // Socket notification to admin
      notificationService.notifyDailySummary(summary);

      // Telegram notification
      await telegramService.notifyDailySummaryTelegram(summary);

      console.log(`✅ [CRON] Daily summary notifications sent`);
    } catch (e) {
      console.error("[CRON] Daily summary failed:", e.message);
    }
  });

  console.log("✅ Cron jobs initialized");
};
