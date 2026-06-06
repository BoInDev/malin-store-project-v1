import express from "express";
import * as stockController from "../controllers/warehouseStock.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { adjustStockSchema } from "../validations/warehouse.validation.js";

const router = express.Router();

// ດຶງ stock ທັງໝົດ (ທຸກ warehouse)
router.get("/", authJwt.verifyToken, stockController.getAll);

// ດຶງ stock ຕາມ stock_id
router.get("/:stock_id", authJwt.verifyToken, stockController.getById);

// ປັບຍອດ stock (Adjustment)
router.post(
  "/adjust",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(adjustStockSchema),
  stockController.adjustStock
);

export default router;