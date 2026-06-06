import express from "express";
import * as reportController from "../controllers/report.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";

const router = express.Router();

router.get("/dashboard", authJwt.verifyToken, reportController.dashboard);
router.get("/sales-by-date", authJwt.verifyToken, authJwt.isManager, reportController.salesByDate);
router.get("/top-products", authJwt.verifyToken, authJwt.isManager, reportController.topProducts);
router.get("/top-customers", authJwt.verifyToken, authJwt.isManager, reportController.topCustomers);
router.get("/stock-low", authJwt.verifyToken, reportController.stockLow);
router.get("/sales-by-payment-type", authJwt.verifyToken, authJwt.isManager, reportController.salesByPaymentType);
router.get("/purchases-summary", authJwt.verifyToken, authJwt.isManager, reportController.purchasesSummary);

export default router;
