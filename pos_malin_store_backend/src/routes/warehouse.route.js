import express from "express";
import * as warehouseController from "../controllers/warehouse.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createWarehouseTypeSchema,
  createWarehouseSchema,
  updateWarehouseSchema,
  assignEmployeeSchema,
} from "../validations/warehouse.validation.js";

const router = express.Router();

// ============================================
// Warehouse Types — /api/warehouses/types
// ============================================
router.get("/types", authJwt.verifyToken, warehouseController.getAllTypes);
router.post(
  "/types",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(createWarehouseTypeSchema),
  warehouseController.createType
);
router.put(
  "/types/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(createWarehouseTypeSchema),
  warehouseController.updateType
);
router.delete(
  "/types/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  warehouseController.removeType
);

// ============================================
// Warehouse CRUD — /api/warehouses
// ============================================
router.get("/", authJwt.verifyToken, warehouseController.getAll);

// Hierarchy endpoints (must be before "/:id" to avoid route capture)
router.get("/tree", authJwt.verifyToken, warehouseController.getTree);
router.get("/by-level/:level", authJwt.verifyToken, warehouseController.getByLevel);
router.get("/:id/allowed-sources", authJwt.verifyToken, warehouseController.getAllowedSources);

router.get("/:id", authJwt.verifyToken, warehouseController.getById);

router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(createWarehouseSchema),
  warehouseController.create
);
router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(updateWarehouseSchema),
  warehouseController.update
);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, warehouseController.remove);

// ============================================
// Warehouse Control — Assign Employee
// POST /api/warehouses/:id/employees
// DELETE /api/warehouses/:id/employees/:control_id
// ============================================
router.post(
  "/:id/employees",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(assignEmployeeSchema),
  warehouseController.assignEmployee
);
router.delete(
  "/:id/employees/:control_id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  warehouseController.removeEmployee
);

// ============================================
// Warehouse Stocks — /api/warehouses/:id/stocks
// ============================================
router.get("/:id/stocks", authJwt.verifyToken, warehouseController.getWarehouseStocks);

export default router;