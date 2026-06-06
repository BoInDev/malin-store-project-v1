import express from "express";
import * as customerCtrl from "../controllers/customerOrder.controller.js";
import {
  authJwt,
  customerAuth,
  validate,
  handleUpload,
} from "../middlewares/index.js";
import { uploadCustomer, uploadSlip } from "../config/multer.config.js";
import {
  createOrderSchema,
  changePasswordSchema,
  updateProfileSchema,
} from "../validations/customerOrder.validation.js";

const router = express.Router();

// ============================================
// Customer Routes (ຕ້ອງ login + ຕ້ອງເປັນ customer)
// ============================================

// Apply middleware to ALL routes in this file
router.use(authJwt.verifyToken);
router.use(customerAuth.isCustomer);
router.use(customerAuth.checkCustomerOwnership);

// ----- Profile -----
router.get("/me", customerCtrl.getMe);
router.put(
  "/me",
  handleUpload(uploadCustomer.single("image")),
  validate(updateProfileSchema),
  customerCtrl.updateMe
);
router.put(
  "/me/change-password",
  validate(changePasswordSchema),
  customerCtrl.changePassword
);

// ----- Stats & Points -----
router.get("/me/stats", customerCtrl.getStats);
router.get("/me/points", customerCtrl.getPointsHistory);

// ----- Orders -----
router.post("/orders", validate(createOrderSchema), customerCtrl.createOrder);
router.get("/orders", customerCtrl.getMyOrders);
router.get("/orders/:id", customerCtrl.getOrderById);
router.put("/orders/:id/cancel", customerCtrl.cancelOrder);
router.post(
  "/orders/:id/slip",
  handleUpload(uploadSlip.single("slip")),
  customerCtrl.uploadSlip
);

export default router;
