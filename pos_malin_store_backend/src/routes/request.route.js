import express from "express";
import * as ctrl from "../controllers/request.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";

const router = express.Router();

// ── Static routes first ──────────────────────────────────
router.get("/types",    authJwt.verifyToken, ctrl.getTypes);
router.get("/statuses", authJwt.verifyToken, ctrl.getStatuses);
router.get("/stats",    authJwt.verifyToken, ctrl.getStats);

// Cart
router.get   ("/cart/:uuid",             authJwt.verifyToken, authJwt.isEmployee, ctrl.getCart);
router.post  ("/cart/:uuid/items",       authJwt.verifyToken, authJwt.isEmployee, ctrl.addCartItem);
router.delete("/cart/:uuid/items/:item_id", authJwt.verifyToken, authJwt.isEmployee, ctrl.removeCartItem);
router.delete("/cart/:uuid",             authJwt.verifyToken, authJwt.isEmployee, ctrl.clearCart);

// ── Workflow (static before /:id) ────────────────────────
router.post("/urgent", authJwt.verifyToken, authJwt.isEmployee, ctrl.createUrgent);

// ── CRUD ─────────────────────────────────────────────────
router.get  ("/",    authJwt.verifyToken,               ctrl.getAll);
router.post ("/",    authJwt.verifyToken, authJwt.isEmployee, ctrl.create);
router.get  ("/:id", authJwt.verifyToken,               ctrl.getById);

// ── Workflow actions ──────────────────────────────────────
router.put("/:id/approve",          authJwt.verifyToken, authJwt.isManager, ctrl.approve);
router.put("/:id/reject",           authJwt.verifyToken, authJwt.isManager, ctrl.reject);
router.put("/:id/start-picking",    authJwt.verifyToken, authJwt.isEmployee, ctrl.startPicking);
router.put("/:id/complete-picking", authJwt.verifyToken, authJwt.isEmployee, ctrl.completePicking);
router.put("/:id/receive",          authJwt.verifyToken, authJwt.isEmployee, ctrl.receive);
router.put("/:id/cancel",           authJwt.verifyToken, authJwt.isEmployee, ctrl.cancel);

export default router;
