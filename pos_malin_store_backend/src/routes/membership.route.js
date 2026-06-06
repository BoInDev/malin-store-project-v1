import express from "express";
import * as ctrl from "../controllers/membership.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";

const router = express.Router();

router.get("/tiers",                         authJwt.verifyToken, ctrl.getTiers);
router.get("/settings",                      authJwt.verifyToken, ctrl.getPointsSettings);
router.get("/search",                        authJwt.verifyToken, ctrl.searchCustomers);
router.get("/calc-redeem",                   authJwt.verifyToken, ctrl.calcRedeem);
router.get("/customers/:id/points-history",  authJwt.verifyToken, ctrl.getPointsHistory);
router.post("/recalc-tiers",                 authJwt.verifyToken, authJwt.isAdmin, ctrl.recalcTiers);

export default router;
