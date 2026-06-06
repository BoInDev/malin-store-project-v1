import express from "express";
import * as customerController from "../controllers/customer.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import handleUpload from "../middlewares/upload.middleware.js";
import { uploadCustomer } from "../config/multer.config.js";
import {
  createCustomerSchema,
  updateCustomerSchema,
  updatePointsSchema,
  resetPasswordSchema,
} from "../validations/customer.validation.js";

const router = express.Router();

// /stats ຕ້ອງຢູ່ກ່ອນ /:id
router.get("/stats", authJwt.verifyToken, authJwt.isManager, customerController.getStats);
router.get("/", authJwt.verifyToken, customerController.getAll);
router.get("/:id", authJwt.verifyToken, customerController.getById);

router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isManager,
  handleUpload(uploadCustomer.single("image")),
  validate(createCustomerSchema),
  customerController.create
);

router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isManager,
  handleUpload(uploadCustomer.single("image")),
  validate(updateCustomerSchema),
  customerController.update
);

router.put(
  "/:id/points",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(updatePointsSchema),
  customerController.updatePoints
);

router.put(
  "/:id/reset-password",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(resetPasswordSchema),
  customerController.resetPassword
);

router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, customerController.remove);

export default router;
