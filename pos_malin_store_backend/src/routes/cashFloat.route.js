import express from "express";
import authJwt from "../middlewares/authJwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { openFloatSchema, closeFloatSchema } from "../validations/cashFloat.validation.js";
import * as ctrl from "../controllers/cashFloat.controller.js";

const router = express.Router();
const { verifyToken, isEmployee, isManager } = authJwt;

// ─── Base Shift (Level 1) ───────────────────────────────────────
router.get("/current",          verifyToken, isEmployee, ctrl.getCurrent);
router.post("/open",            verifyToken, isEmployee, validate(openFloatSchema), ctrl.openFloat);
router.put("/:id/close",        verifyToken, isEmployee, validate(closeFloatSchema), ctrl.closeFloat);
router.get("/:id/summary",      verifyToken, isEmployee, ctrl.getSummary);

// ─── Level 3: static routes BEFORE /:id ────────────────────────
router.get("/denominations",    verifyToken, isEmployee, ctrl.getDenominations);
router.get("/alert-config",     verifyToken, isEmployee, ctrl.getAlertConfig);
router.put("/alert-config",     verifyToken, isManager,  ctrl.saveAlertConfig);
router.get("/alert-logs",       verifyToken, isEmployee, ctrl.getAlertLogs);
router.put("/alert-logs/:id/ack", verifyToken, isEmployee, ctrl.acknowledgeAlert);

// top-up requests (no float_id in path)
router.get("/topup-requests",               verifyToken, isEmployee, ctrl.listTopupRequests);
router.put("/topup-requests/:id/approve",   verifyToken, isManager,  ctrl.approveTopup);
router.put("/topup-requests/:id/reject",    verifyToken, isManager,  ctrl.rejectTopup);

// ─── Level 3: per-float routes ─────────────────────────────────
router.get("/:id/balance",       verifyToken, isEmployee, ctrl.getBalance);
router.get("/:id/counts",        verifyToken, isEmployee, ctrl.getCashCounts);
router.post("/:id/counts",       verifyToken, isEmployee, ctrl.saveCashCount);
router.get("/:id/transactions",  verifyToken, isEmployee, ctrl.getTransactions);
router.post("/:id/transactions", verifyToken, isEmployee, ctrl.addTransaction);
router.get("/:id/drops",         verifyToken, isEmployee, ctrl.getDrops);
router.post("/:id/drop",         verifyToken, isEmployee, ctrl.recordDrop);
router.post("/:id/topup",        verifyToken, isEmployee, ctrl.requestTopup);

// ─── Base /:id  (keep after specifics) ─────────────────────────
router.get("/:id",  verifyToken, isEmployee, ctrl.getById);
router.get("/",     verifyToken, isManager,  ctrl.getAll);

export default router;
