import express from "express";
import * as employeeController from "../controllers/employee.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import handleUpload from "../middlewares/upload.middleware.js";
import { uploadEmployee } from "../config/multer.config.js";
import {
  createEmployeeSchema,
  updateEmployeeSchema,
  resetPasswordSchema,
} from "../validations/employee.validation.js";

const router = express.Router();

// /stats ຕ້ອງຢູ່ກ່ອນ /:id
router.get("/stats", authJwt.verifyToken, authJwt.isManager, employeeController.getStats);
router.get("/", authJwt.verifyToken, employeeController.getAll);
router.get("/:id", authJwt.verifyToken, employeeController.getById);

router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isAdmin,
  handleUpload(uploadEmployee.single("image")),
  validate(createEmployeeSchema),
  employeeController.create
);

router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  handleUpload(uploadEmployee.single("image")),
  validate(updateEmployeeSchema),
  employeeController.update
);

router.put(
  "/:id/reset-password",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(resetPasswordSchema),
  employeeController.resetPassword
);

router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, employeeController.remove);

export default router;