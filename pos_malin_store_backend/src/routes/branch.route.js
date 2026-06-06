import express from "express";
import * as branchController from "../controllers/branch.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createBranchSchema,
  updateBranchSchema,
} from "../validations/branch.validation.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, branchController.getAll);
router.get("/:id", authJwt.verifyToken, branchController.getById);
router.post(
  "/",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(createBranchSchema),
  branchController.create
);
router.put(
  "/:id",
  authJwt.verifyToken,
  authJwt.isAdmin,
  validate(updateBranchSchema),
  branchController.update
);
router.delete("/:id", authJwt.verifyToken, authJwt.isAdmin, branchController.remove);

export default router;