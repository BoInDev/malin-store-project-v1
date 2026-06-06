import express from "express";
import * as settingsCtrl from "../controllers/settings.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";

const router = express.Router();

router.get("/", authJwt.verifyToken, settingsCtrl.getSettings);
router.put("/", authJwt.verifyToken, authJwt.isAdmin, settingsCtrl.updateSettings);
router.get("/vat-types", authJwt.verifyToken, settingsCtrl.getVatTypes);

export default router;
