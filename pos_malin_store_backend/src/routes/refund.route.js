import express from "express";
import * as refundController from "../controllers/refund.controller.js";
import { authJwt } from "../middlewares/index.js";
import validate from "../middlewares/validate.middleware.js";
import { requirePermission } from "../middlewares/permission.middleware.js";
import * as refundValidations from "../validations/refund.validation.js";

const router = express.Router();

// All refund routes require authentication
router.use(authJwt.verifyToken);

// ============================================
// Public to authenticated users with refund permissions
// ============================================

// Get bill details for refund eligibility check
router.get("/bill/:saleItemId",
  requirePermission("/refunds", "view"),
  refundController.getBillForRefund
);

// Get refund statistics (dashboard)
router.get("/stats",
  requirePermission("/refunds", "view"),
  validate(refundValidations.getStatsSchema),
  refundController.getStats
);

// List refunds with filters and pagination
router.get("/",
  requirePermission("/refunds", "view"),
  validate(refundValidations.getRefundsSchema),
  refundController.list
);

// Get specific refund details
router.get("/:id",
  requirePermission("/refunds", "view"),
  refundController.getById
);

// Download refund receipt PDF
router.get("/:id/receipt",
  requirePermission("/refunds", "print"),
  refundController.downloadReceipt
);

// ============================================
// Create refund (Sales staff + Admin)
// ============================================
router.post("/",
  requirePermission("/refunds", "create"),
  validate(refundValidations.createRefundSchema),
  refundController.create
);

// ============================================
// Admin-only operations
// ============================================

// Approve refund (if approval workflow is enabled)
router.patch("/:id/approve",
  requirePermission("/refunds", "approve"),
  refundController.approve
);

// Cancel refund (Admin only)
router.patch("/:id/cancel",
  requirePermission("/refunds", "delete"),
  refundController.cancel
);

export default router;