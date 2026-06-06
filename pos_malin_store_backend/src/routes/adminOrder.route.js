import express from "express";
import * as adminOrderController from "../controllers/adminOrder.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { confirmOrderSchema, cancelOrderSchema } from "../validations/adminOrder.validation.js";


const router = express.Router();

// ⚠️ Static routes first
router.get("/stats", authJwt.verifyToken, authJwt.isManager, adminOrderController.getStats);

router.get("/", authJwt.verifyToken, authJwt.isManager, adminOrderController.getAll);
router.get("/:id", authJwt.verifyToken, authJwt.isManager, adminOrderController.getById);

router.put(
  "/:id/confirm",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(confirmOrderSchema),
  adminOrderController.confirmOrder
);

router.put(
  "/:id/ship",
  authJwt.verifyToken,
  authJwt.isManager,
  adminOrderController.shipOrder
);

router.put(
  "/:id/deliver",
  authJwt.verifyToken,
  authJwt.isManager,
  adminOrderController.deliverOrder
);

router.put(
  "/:id/cancel",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(cancelOrderSchema),
  adminOrderController.cancelOrder
);

router.put("/:id/approve-cancel", authJwt.verifyToken, authJwt.isManager, adminOrderController.approveCancelRequest);
router.put("/:id/reject-cancel",  authJwt.verifyToken, authJwt.isManager, adminOrderController.rejectCancelRequest);
router.put("/:id/mark-refunded",  authJwt.verifyToken, authJwt.isManager, adminOrderController.markRefunded);

export default router;
