import express from "express";

import authRoutes from "./auth.route.js";
import roleRoutes from "./role.route.js";
import positionRoutes from "./position.route.js";
import departRoutes from "./depart.route.js";
import provinceRoutes from "./province.route.js";
import districtRoutes from "./district.route.js";
import villageRoutes from "./village.route.js";
import branchRoutes from "./branch.route.js";
import employeeRoutes from "./employee.route.js";
import customerRoutes from "./customer.route.js";
import categoryRoutes from "./itemProductCategory.route.js";
import packTypeRoutes from "./itemPackType.route.js";
import saleTypeRoutes from "./itemSaleType.route.js";
import productRoutes from "./itemProduct.route.js";
import warehouseRoutes from "./warehouse.route.js";
import stockRoutes from "./warehouseStock.route.js";
import movementRoutes from "./stockMovement.route.js";
import supplierRoutes from "./supplier.route.js";
import purchaseRoutes from "./purchase.route.js";
import requestRoutes from "./request.route.js";
import saleRoutes from "./sale.route.js";
import refundRoutes from "./refund.route.js";
import reportRoutes from "./report.route.js";
import adminOrderRoutes from "./adminOrder.route.js";
import cashFloatRoutes from "./cashFloat.route.js";
import pdfRoutes from "./pdf.route.js";
import publicRoutes from "./public.route.js";
import permissionRoutes from "./permission.route.js";
import settingsRoutes from "./settings.route.js";
import membershipRoutes from "./membership.route.js";
import employeeReportRoutes from "./employeeReport.route.js";
import stockTakeRoutes from "./stockTake.route.js";
import alertRoutes from "./alert.route.js";
import activityLogRoutes from "./activityLog.route.js";
import pricingRoutes from "./pricing.route.js";
import promotionRoutes from "./promotion.route.js";
import expiryRoutes from "./expiry.route.js";

// Testing routes (development only)
import testRoutes from "./test.routes.js";

// Customer (auth required - customer only)
import customerOrderRoutes from "./customerOrder.route.js";

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "POS Malin Store API ກຳລັງເຮັດວຽກປົກກະຕິ",
    timestamp: new Date().toISOString(),
  });
});

// Auth
router.use("/auth", authRoutes);

// Master Data
router.use("/roles", roleRoutes);
router.use("/positions", positionRoutes);
router.use("/departs", departRoutes);

// Location
router.use("/provinces", provinceRoutes);
router.use("/districts", districtRoutes);
router.use("/villages", villageRoutes);
router.use("/branches", branchRoutes);

// User
router.use("/employees", employeeRoutes);
router.use("/customers", customerRoutes);

// Product
router.use("/categories", categoryRoutes);
router.use("/pack-types", packTypeRoutes);
router.use("/sale-types", saleTypeRoutes);
router.use("/products", productRoutes);

// Warehouse & Stock
router.use("/warehouses", warehouseRoutes);
router.use("/stocks", stockRoutes);
router.use("/movements", movementRoutes);

// Supplier & Purchase
router.use("/suppliers", supplierRoutes);
router.use("/purchases", purchaseRoutes);

// Request & Sale
router.use("/requests", requestRoutes);
router.use("/sales", saleRoutes);

// Refunds
router.use("/refunds", refundRoutes);

// Reports
router.use("/reports", reportRoutes);

// Admin — Customer Orders
router.use("/admin/orders", adminOrderRoutes);

// Cash Float (Shift Management)
router.use("/cash-floats", cashFloatRoutes);

// PDF Downloads
router.use("/pdf", pdfRoutes);

router.use("/public", publicRoutes);

// Permissions
router.use("/permissions", permissionRoutes);

// Settings
router.use("/settings", settingsRoutes);

// Membership
router.use("/membership", membershipRoutes);

// Management System
router.use("/reports",     employeeReportRoutes);
router.use("/stock-takes", stockTakeRoutes);
router.use("/alerts",      alertRoutes);
router.use("/logs",        activityLogRoutes);

// Pricing & Promotions
router.use("/pricing",     pricingRoutes);
router.use("/promotions",  promotionRoutes);
router.use("/expiry",      expiryRoutes);

// Customer APIs (customer auth required)
router.use("/customerOrder", customerOrderRoutes);

// Testing routes (development only)
if (process.env.NODE_ENV === "development") {
  router.use("/test", testRoutes);
}

export default router;