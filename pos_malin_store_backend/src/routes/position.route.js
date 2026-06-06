import express from "express";
import * as positionController from "../controllers/position.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createPositionSchema,
  updatePositionSchema,
} from "../validations/position.validation.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, positionController.getAll);
router.get("/:id", authJwt.verifyToken, positionController.getById);
router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(createPositionSchema),
  positionController.create
);
router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(updatePositionSchema),
  positionController.update
);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, positionController.remove);

export default router;