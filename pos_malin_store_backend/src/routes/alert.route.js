import express from "express";
import * as ctrl from "../controllers/alert.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";

const router = express.Router();

router.get   ("/low-stock",       authJwt.verifyToken, ctrl.getLowStock);
router.get   ("/expiring",        authJwt.verifyToken, ctrl.getExpiring);
router.get   ("/urgent-requests", authJwt.verifyToken, ctrl.getUrgentRequests);
router.get   ("/summary",         authJwt.verifyToken, ctrl.getSummary);
router.get   ("/configs",         authJwt.verifyToken, authJwt.isManager, ctrl.getConfigs);
router.post  ("/configs",         authJwt.verifyToken, authJwt.isManager, ctrl.upsertConfig);

export default router;
