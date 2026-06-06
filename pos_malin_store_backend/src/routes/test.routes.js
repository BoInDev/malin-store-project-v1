import { Router } from "express";
import * as alertRepo from "../repositories/alert.repository.js";
import * as reportRepo from "../repositories/employeeReport.repository.js";
import * as notificationService from "../services/notification.service.js";
import * as telegramService from "../services/telegram.service.js";

const router = Router();

// ============================================
// Test Low Stock Alert
// ============================================
router.post("/trigger-low-stock-alert", async (req, res) => {
  try {
    console.log("🧪 [TEST] Triggering low stock alert manually...");

    const lowStock = await alertRepo.getLowStockProducts();

    if (lowStock.length === 0) {
      return res.json({
        success: true,
        message: "No low stock items found",
        data: { count: 0 }
      });
    }

    console.log(`📦 [TEST] Found ${lowStock.length} low stock items`);

    // Test notifications (limit to first 3 for testing)
    for (const product of lowStock.slice(0, 3)) {
      // Socket notification
      notificationService.notifyLowStock(product);

      // Telegram notification
      await telegramService.notifyLowStockTelegram(product, product.total_quantity);
    }

    console.log(`✅ [TEST] Low stock notifications sent for ${Math.min(lowStock.length, 3)} items`);

    res.json({
      success: true,
      message: "Low stock alerts sent successfully",
      data: {
        total_items: lowStock.length,
        notified_items: Math.min(lowStock.length, 3),
        items: lowStock.slice(0, 3)
      }
    });

  } catch (error) {
    console.error("❌ [TEST] Low stock alert failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send low stock alerts",
      error: error.message
    });
  }
});

// ============================================
// Test Expiry Alert
// ============================================
router.post("/trigger-expiry-alert", async (req, res) => {
  try {
    console.log("🧪 [TEST] Triggering expiry alert manually...");

    const expiring = await alertRepo.getExpiringProducts(30);

    if (expiring.length === 0) {
      return res.json({
        success: true,
        message: "No expiring products found",
        data: { count: 0 }
      });
    }

    console.log(`📅 [TEST] Found ${expiring.length} expiring products`);

    // Socket notification
    notificationService.notifyExpiringProducts(expiring);

    // Telegram notification
    await telegramService.notifyExpiringProductsTelegram(expiring);

    console.log(`✅ [TEST] Expiry notifications sent for ${expiring.length} items`);

    res.json({
      success: true,
      message: "Expiry alerts sent successfully",
      data: {
        total_items: expiring.length,
        items: expiring.slice(0, 5)
      }
    });

  } catch (error) {
    console.error("❌ [TEST] Expiry alert failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send expiry alerts",
      error: error.message
    });
  }
});

// ============================================
// Test Daily Summary
// ============================================
router.post("/trigger-daily-summary", async (req, res) => {
  try {
    console.log("🧪 [TEST] Triggering daily summary manually...");

    const summary = await reportRepo.getDailySummary({ date: new Date() });

    console.log(`📊 [TEST] Daily summary: ${summary.summary?.total_bills || 0} bills, ${summary.summary?.total_sales || 0} LAK`);

    // Socket notification
    notificationService.notifyDailySummary(summary);

    // Telegram notification
    await telegramService.notifyDailySummaryTelegram(summary);

    console.log(`✅ [TEST] Daily summary notifications sent`);

    res.json({
      success: true,
      message: "Daily summary sent successfully",
      data: summary
    });

  } catch (error) {
    console.error("❌ [TEST] Daily summary failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send daily summary",
      error: error.message
    });
  }
});

// ============================================
// Test Simple Telegram Message
// ============================================
router.post("/test-telegram", async (req, res) => {
  try {
    const { message = "🧪 Test message from POS Malin Store!" } = req.body;

    console.log("🧪 [TEST] Sending test telegram message...");

    await telegramService.sendMessage(null, message);

    console.log("✅ [TEST] Telegram test message sent");

    res.json({
      success: true,
      message: "Test telegram message sent successfully",
      data: { message }
    });

  } catch (error) {
    console.error("❌ [TEST] Telegram test failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send telegram test",
      error: error.message
    });
  }
});

export default router;