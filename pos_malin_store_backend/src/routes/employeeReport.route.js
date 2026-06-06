import express from "express";
import * as ctrl from "../controllers/employeeReport.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";

const router = express.Router();

router.get("/sales-by-employee",  authJwt.verifyToken, authJwt.isManager, ctrl.getSalesByEmployee);
router.get("/my-shift",           authJwt.verifyToken, authJwt.isEmployee, ctrl.getMyShift);
router.get("/leaderboard",        authJwt.verifyToken, authJwt.isEmployee, ctrl.getLeaderboard);
router.get("/daily-summary",      authJwt.verifyToken, authJwt.isManager,  ctrl.getDailySummary);
router.get("/employee/:id/sales", authJwt.verifyToken, authJwt.isManager,  ctrl.getEmployeeSales);

export default router;
