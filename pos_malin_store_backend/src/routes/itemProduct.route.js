import express from "express";
import * as productController from "../controllers/itemProduct.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import handleUpload from "../middlewares/upload.middleware.js";
import { uploadProduct } from "../config/multer.config.js";
import {
  createProductSchema,
  updateProductSchema,
  createSalePriceSchema,
} from "../validations/itemProduct.validation.js";

const router = express.Router();

// ⚠️ /barcode/:barcode ຕ້ອງຢູ່ກ່ອນ /:id
router.get("/barcode/:barcode", authJwt.verifyToken, productController.getByBarcode);
router.get("/", authJwt.verifyToken, productController.getAll);
router.get("/:id", authJwt.verifyToken, productController.getById);

router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isManager,
  handleUpload(uploadProduct.single("image")),
  validate(createProductSchema),
  productController.create
);

router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isManager,
  handleUpload(uploadProduct.single("image")),
  validate(updateProductSchema),
  productController.update
);

router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, productController.remove);

// Sale Price nested routes
router.post(
  "/:id/sale-prices",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(createSalePriceSchema),
  productController.addSalePrice
);

router.put(
  "/:id/sale-prices/:price_id",
  authJwt.verifyToken,
  authJwt.isManager,
  validate(createSalePriceSchema),
  productController.updateSalePrice
);

router.delete(
  "/:id/sale-prices/:price_id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  productController.deleteSalePrice
);

export default router;