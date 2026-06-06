import express from "express";
import * as ctrl from "../controllers/stockTake.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";

const router = express.Router();

router.get  ("/",                authJwt.verifyToken, authJwt.isEmployee, ctrl.getAll);
router.post ("/",                authJwt.verifyToken, authJwt.isManager,  ctrl.create);
router.get  ("/:id",             authJwt.verifyToken, authJwt.isEmployee, ctrl.getById);
router.put  ("/:id/count",       authJwt.verifyToken, authJwt.isEmployee, ctrl.updateCount);
router.put  ("/:id/complete",    authJwt.verifyToken, authJwt.isManager,  ctrl.complete);
router.put  ("/:id/apply",       authJwt.verifyToken, authJwt.isManager,  ctrl.applyAdjustments);

export default router;
