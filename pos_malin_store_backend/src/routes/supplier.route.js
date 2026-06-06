import express from "express";
import * as supplierController from "../controllers/supplier.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createSupplierSchema,
  updateSupplierSchema,
  addSupplierProductSchema,
  addSupplierCostSchema,
} from "../validations/supplier.validation.js";

const router = express.Router();

// Supplier CRUD
router.get("/", authJwt.verifyToken, supplierController.getAll);
router.get("/:id", authJwt.verifyToken, supplierController.getById);
router.post("/", authJwt.verifyToken, authJwt.isManager, validate(createSupplierSchema), supplierController.create);
router.put("/:id", authJwt.verifyToken, authJwt.isManager, validate(updateSupplierSchema), supplierController.update);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, supplierController.remove);

// Supplier Products
router.get("/:id/products", authJwt.verifyToken, supplierController.getProducts);
router.post("/:id/products", authJwt.verifyToken, authJwt.isManager, validate(addSupplierProductSchema), supplierController.addProduct);
router.put("/:id/products/:sp_id", authJwt.verifyToken, authJwt.isManager, validate(addSupplierProductSchema), supplierController.updateProduct);
router.delete("/:id/products/:sp_id", authJwt.verifyToken, authJwt.isAdmin, supplierController.removeProduct);

// Supplier Costs
router.get("/:id/costs", authJwt.verifyToken, supplierController.getAllCosts);
router.get("/:id/costs/:product_id", authJwt.verifyToken, supplierController.getCosts);
router.post("/:id/costs", authJwt.verifyToken, authJwt.isManager, validate(addSupplierCostSchema), supplierController.addCost);
router.delete("/:id/costs/:cost_id", authJwt.verifyToken, authJwt.isAdmin, supplierController.removeCost);

export default router;