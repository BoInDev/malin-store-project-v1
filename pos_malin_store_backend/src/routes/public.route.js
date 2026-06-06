import express from "express";
import * as publicCtrl from "../controllers/public.controller.js";

const router = express.Router();

// ============================================
// Public Routes (ບໍ່ຕ້ອງ login)
// ໃຊ້ສຳລັບ customer browse ສິນຄ້າ
// ============================================

// Products
router.get("/products", publicCtrl.getProducts);
router.get("/products/barcode/:barcode", publicCtrl.getProductByBarcode);
router.get("/products/:id", publicCtrl.getProductById);

// Categories
router.get("/categories", publicCtrl.getCategories);

// Featured / Best sellers
router.get("/featured", publicCtrl.getFeatured);

// Branches
router.get("/branches", publicCtrl.getBranches);

export default router;
