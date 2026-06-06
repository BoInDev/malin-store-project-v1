import express from "express";
import * as authController from "../controllers/auth.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  loginSchema,
  registerEmployeeSchema,
  registerCustomerSchema,
  changePasswordSchema,
} from "../validations/auth.validation.js";
import { authLimiter } from "../middlewares/rateLimiter.middleware.js";

const router = express.Router();

// ============================================
// Public Routes (ບໍ່ຕ້ອງ Token)
// ============================================

// Login
router.post("/login", authLimiter, validate(loginSchema), authController.login);

// Register Customer (ສາທາລະນະ — ລູກຄ້າລົງທະບຽນເອງ)
router.post(
  "/register/customer",
  authLimiter,
  validate(registerCustomerSchema),
  authController.registerCustomer
);

// Refresh Token
router.post("/refresh-token", authController.refreshToken);

// Logout
router.post("/logout", authController.logout);

// ============================================
// Protected Routes (ຕ້ອງ Token)
// ============================================

// Register Employee (Admin only — ສ້າງບັນຊີພະນັກງານ)
router.post(
  "/register/employee",
  validate(registerEmployeeSchema),
  authController.registerEmployee
);

// Get current user info
router.get("/me", authJwt.verifyToken, authController.getMe);

// Change own password
router.put(
  "/change-password",
  authJwt.verifyToken,
  validate(changePasswordSchema),
  authController.changePassword
);

export default router;