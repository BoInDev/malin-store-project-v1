import express from "express";
import authJwt from "../middlewares/authJwt.middleware.js";
import * as ctrl from "../controllers/promotion.controller.js";

const router = express.Router();
const { verifyToken } = authJwt;

router.get("/",            verifyToken, ctrl.list);
router.get("/stats",       verifyToken, ctrl.getStats);
router.get("/active",      verifyToken, ctrl.getActiveNow);
router.get("/:id",         verifyToken, ctrl.getById);
router.post("/",           verifyToken, ctrl.create);
router.put("/:id",         verifyToken, ctrl.update);
router.put("/:id/toggle",  verifyToken, ctrl.toggle);
router.delete("/:id",      verifyToken, ctrl.remove);

export default router;
