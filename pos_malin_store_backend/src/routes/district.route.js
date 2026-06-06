import express from "express";
import * as districtController from "../controllers/district.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createDistrictSchema,
  updateDistrictSchema,
} from "../validations/location.validation.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, districtController.getAll);
router.get("/:id", authJwt.verifyToken, districtController.getById);
router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(createDistrictSchema),
  districtController.create
);
router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(updateDistrictSchema),
  districtController.update
);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, districtController.remove);

export default router;