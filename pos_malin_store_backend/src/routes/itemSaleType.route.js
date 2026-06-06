import express from "express";
import * as saleTypeController from "../controllers/itemSaleType.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { createSaleTypeSchema, updateSaleTypeSchema } from "../validations/itemSaleType.validation.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, saleTypeController.getAll);
router.get("/:id", authJwt.verifyToken, saleTypeController.getById);
router.post("/", authJwt.verifyToken, authJwt.isAdmin, validate(createSaleTypeSchema), saleTypeController.create);
router.put("/:id", authJwt.verifyToken, authJwt.isAdmin, validate(updateSaleTypeSchema), saleTypeController.update);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, saleTypeController.remove);

export default router;
