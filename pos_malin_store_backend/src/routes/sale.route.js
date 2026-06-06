import express from "express";
import * as saleController from "../controllers/sale.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createSaleSchema,
  updatePaymentSchema,
  cancelSaleSchema,
  confirmOrderSchema,
  cartItemSchema,
} from "../validations/sale.validation.js";

const router = express.Router();

// ============================================
// ⚠️ Static routes MUST come before /:id
// ============================================

// Payment lookups
router.get("/payment-statuses", authJwt.verifyToken, saleController.getPaymentStatuses);
router.get("/payment-types", authJwt.verifyToken, saleController.getPaymentTypes);

// Reports / Summary
router.get("/summary/today", authJwt.verifyToken, saleController.getSummaryToday);
router.get("/summary/profit", authJwt.verifyToken, saleController.getProfitSummary);
router.get("/summary/top-products", authJwt.verifyToken, saleController.getTopProducts);
router.get("/summary/by-date", authJwt.verifyToken, saleController.getSummaryByDate);

// Customer order admin view
router.get("/customer-orders", authJwt.verifyToken, authJwt.isManager, saleController.getCustomerOrders);

// Cart (POS temporary — in-memory)
router.post("/cart", authJwt.verifyToken, authJwt.isEmployee, saleController.createCart);
router.get("/cart/:uuid", authJwt.verifyToken, authJwt.isEmployee, saleController.getCart);
router.post(
  "/cart/:uuid/items",
  authJwt.verifyToken,
  authJwt.isEmployee,
  validate(cartItemSchema),
  saleController.addCartItem
);
router.delete("/cart/:uuid/items/:item_id", authJwt.verifyToken, authJwt.isEmployee, saleController.removeCartItem);
router.delete("/cart/:uuid", authJwt.verifyToken, authJwt.isEmployee, saleController.clearCart);

// ============================================
// Sale CRUD
// ============================================
router.get("/", authJwt.verifyToken, saleController.getAll);
router.get("/:id", authJwt.verifyToken, saleController.getById);

router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isEmployee,
  validate(createSaleSchema),
  saleController.createSale
);

// ============================================
// Sale Status Actions
// ============================================
router.put(
  "/:id/payment",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(updatePaymentSchema),
  saleController.updatePayment
);

router.put(
  "/:id/cancel",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(cancelSaleSchema),
  saleController.cancelSale
);

// Customer order flow
router.put(
  "/:id/confirm",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(confirmOrderSchema),
  saleController.confirmOrder
);

router.put(
  "/:id/ship",
  authJwt.verifyToken,
  authJwt.isManager,
  saleController.shipOrder
);

router.put(
  "/:id/deliver",
  authJwt.verifyToken,
  authJwt.isManager,
  saleController.deliverOrder
);

export default router;
