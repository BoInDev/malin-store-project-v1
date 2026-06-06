import express from "express";
import * as provinceController from "../controllers/province.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createProvinceSchema,
  updateProvinceSchema,
} from "../validations/location.validation.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, provinceController.getAll);
router.get("/:id", authJwt.verifyToken, provinceController.getById);
router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(createProvinceSchema),
  provinceController.create
);
router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(updateProvinceSchema),
  provinceController.update
);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, provinceController.remove);

export default router;