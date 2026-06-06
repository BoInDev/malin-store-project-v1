import express from "express";
import * as categoryController from "../controllers/itemProductCategory.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { createCategorySchema, updateCategorySchema } from "../validations/category.validation.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, categoryController.getAll);
router.get("/:id", authJwt.verifyToken, categoryController.getById);
router.post("/", authJwt.verifyToken, authJwt.isAdmin, validate(createCategorySchema), categoryController.create);
router.put("/:id", authJwt.verifyToken, authJwt.isAdmin, validate(updateCategorySchema), categoryController.update);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, categoryController.remove);

export default router;