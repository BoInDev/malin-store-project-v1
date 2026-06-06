import express from "express";
import * as ctrl from "../controllers/activityLog.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";

const router = express.Router();

router.get("/activity", authJwt.verifyToken, authJwt.isAdmin, ctrl.getLogs);

export default router;
