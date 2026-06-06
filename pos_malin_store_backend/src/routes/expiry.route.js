import express from "express";
import authJwt from "../middlewares/authJwt.middleware.js";
import * as ctrl from "../controllers/expiry.controller.js";

const router = express.Router();
const { verifyToken } = authJwt;

router.get("/rules",           verifyToken, ctrl.getRules);
router.post("/rules",          verifyToken, ctrl.saveRule);
router.delete("/rules/:id",    verifyToken, ctrl.deleteRule);

router.get("/products",        verifyToken, ctrl.getExpiringProducts);
router.get("/summary",         verifyToken, ctrl.getSummary);
router.get("/log",             verifyToken, ctrl.getLog);

router.post("/write-off",      verifyToken, ctrl.writeOff);
router.post("/run-auto-promo", verifyToken, ctrl.runAutoPromo);
router.post("/update-statuses",verifyToken, ctrl.updateStatuses);

export default router;
