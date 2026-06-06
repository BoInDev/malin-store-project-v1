import express from "express";
import * as ctrl from "../controllers/stockMovement.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";

const router = express.Router();

router.get("/types",               authJwt.verifyToken, ctrl.getTypes);
router.get("/product/:id",         authJwt.verifyToken, ctrl.getByProduct);
router.get("/reference/:type/:id", authJwt.verifyToken, ctrl.getByReference);
router.get("/",                    authJwt.verifyToken, ctrl.getAll);
router.get("/:id",                 authJwt.verifyToken, ctrl.getById);

export default router;
