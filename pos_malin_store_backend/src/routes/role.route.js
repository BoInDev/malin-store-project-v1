import express from "express";
import * as roleController from "../controllers/role.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { createRoleSchema, updateRoleSchema } from "../validations/role.validation.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, roleController.getAll);
router.get("/:id", authJwt.verifyToken, roleController.getById);
router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(createRoleSchema),
  roleController.create
);
router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(updateRoleSchema),
  roleController.update
);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, roleController.remove);

export default router;