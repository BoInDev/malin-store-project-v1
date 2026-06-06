import express from "express";
import * as departController from "../controllers/depart.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { createDepartSchema, updateDepartSchema } from "../validations/depart.validation.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, departController.getAll);
router.get("/:id", authJwt.verifyToken, departController.getById);
router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(createDepartSchema),
  departController.create
);
router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(updateDepartSchema),
  departController.update
);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, departController.remove);

export default router;