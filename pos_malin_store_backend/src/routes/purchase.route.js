import express from "express";
import * as purchaseController from "../controllers/purchase.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createPurchaseSchema,
  updatePurchaseSchema,
  receivePurchaseSchema,
  cancelPurchaseSchema,
  addPaymentSchema,
  confirmPurchaseBodySchema,
  cartItemSchema,
  updateCartItemSchema,
  confirmFromCartSchema,
  updateBillStatusSchema,
} from "../validations/purchase.validation.js";

const router = express.Router();

// ============================================
// ⚠️ Static routes MUST come before /:id
// ============================================

// Stats & helpers
router.get("/stats", authJwt.verifyToken, authJwt.isManager, purchaseController.getStats);
router.get("/low-stock", authJwt.verifyToken, authJwt.isManager, purchaseController.getLowStock);
router.get("/supplier-price/:supplier_id/:product_id", authJwt.verifyToken, authJwt.isManager, purchaseController.getSupplierPrice);
router.get("/price-comparison/:product_id", authJwt.verifyToken, authJwt.isManager, purchaseController.getPriceComparison);

// ============================================
// Legacy cart routes (DB-based, UUID per session)
// ============================================
router.post("/cart", authJwt.verifyToken, authJwt.isEmployee, purchaseController.newCartUuid);
router.get("/cart/:uuid", authJwt.verifyToken, purchaseController.getCart);
router.post(
  "/cart/:uuid/items",
  authJwt.verifyToken,
  authJwt.isEmployee,
  validate(cartItemSchema),
  purchaseController.addToCart
);
router.put(
  "/cart/:uuid/items/:cart_id",
  authJwt.verifyToken,
  authJwt.isEmployee,
  validate(updateCartItemSchema),
  purchaseController.updateCartItem
);
router.delete("/cart/:uuid/items/:cart_id", authJwt.verifyToken, authJwt.isEmployee, purchaseController.removeFromCart);
router.delete("/cart/:uuid", authJwt.verifyToken, authJwt.isEmployee, purchaseController.clearCart);

// Legacy: confirm directly from cart (creates + receives stock immediately)
router.post(
  "/confirm-from-cart",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(confirmFromCartSchema),
  purchaseController.confirmFromCart
);

// ============================================
// Purchase CRUD
// ============================================
router.get("/", authJwt.verifyToken, purchaseController.getAll);
router.get("/:id", authJwt.verifyToken, purchaseController.getById);

// Create draft PO
router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(createPurchaseSchema),
  purchaseController.createPurchase
);

// Update draft PO
router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(updatePurchaseSchema),
  purchaseController.updatePurchase
);

// Delete draft PO
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, purchaseController.deletePurchase);

// ============================================
// Purchase Workflow Actions
// ============================================

// Submit: draft → pending (ສົ່ງຂໍອະນຸມັດ)
router.post("/:id/submit", authJwt.verifyToken, authJwt.isManager, purchaseController.submitPurchase);

// Approve: pending → approved (ອະນຸມັດ, manager/admin only)
router.post("/:id/approve", authJwt.verifyToken, authJwt.isAdmin, purchaseController.approvePurchase);

// Mark ordered: approved → ordered (ສົ່ງໃຫ້ຜູ້ສະໜອງ)
router.post("/:id/order", authJwt.verifyToken, authJwt.isManager, purchaseController.markOrdered);

// Receive (GRN): ordered/partial → received/partial (ຮັບສິນຄ້າເຂົ້າຄັງ)
router.post(
  "/:id/receive",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(receivePurchaseSchema),
  purchaseController.receivePurchase
);

// Close: received → closed (ປິດໃບສັ່ງຊື້)
router.post("/:id/close", authJwt.verifyToken, authJwt.isManager, purchaseController.closePurchase);

// Cancel: can cancel draft/pending/approved/ordered (ຍົກເລີກ, admin only)
router.put(
  "/:id/cancel",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(cancelPurchaseSchema),
  purchaseController.cancelPurchase
);

// ============================================
// Payments
// ============================================
router.get("/:id/payments", authJwt.verifyToken, authJwt.isManager, purchaseController.getPayments);
router.post(
  "/:id/payments",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(addPaymentSchema),
  purchaseController.addPayment
);

// ============================================
// Legacy status update
// ============================================
router.put(
  "/:id/status",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(updateBillStatusSchema),
  purchaseController.updateStatus
);

// Legacy confirm (old flow — kept for backward compat)
router.put(
  "/:id/confirm",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(confirmPurchaseBodySchema),
  purchaseController.approvePurchase
);

export default router;
