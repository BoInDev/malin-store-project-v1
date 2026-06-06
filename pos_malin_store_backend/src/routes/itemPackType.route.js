import express from "express";
import * as packTypeController from "../controllers/itemPackType.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { createPackTypeSchema, updatePackTypeSchema } from "../validations/itemPackType.validation.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, packTypeController.getAll);
router.get("/:id", authJwt.verifyToken, packTypeController.getById);
router.post("/", authJwt.verifyToken, authJwt.isAdmin, validate(createPackTypeSchema), packTypeController.create);
router.put("/:id", authJwt.verifyToken, authJwt.isAdmin, validate(updatePackTypeSchema), packTypeController.update);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, packTypeController.remove);

export default router;
