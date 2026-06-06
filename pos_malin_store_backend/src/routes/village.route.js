import express from "express";
import * as villageController from "../controllers/village.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createVillageSchema,
  updateVillageSchema,
} from "../validations/location.validation.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, villageController.getAll);
router.get("/:id", authJwt.verifyToken, villageController.getById);
router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(createVillageSchema),
  villageController.create
);
router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(updateVillageSchema),
  villageController.update
);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, villageController.remove);

export default router;