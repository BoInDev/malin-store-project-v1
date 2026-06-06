import express from "express";
import authJwt from "../middlewares/authJwt.middleware.js";
import * as ctrl from "../controllers/pricing.controller.js";

const router = express.Router();
const { verifyToken } = authJwt;

router.get("/customer-groups",          verifyToken, ctrl.getCustomerGroups);
router.post("/customer-groups",         verifyToken, ctrl.createCustomerGroup);
router.put("/customer-groups/:id",      verifyToken, ctrl.updateCustomerGroup);
router.delete("/customer-groups/:id",   verifyToken, ctrl.deleteCustomerGroup);

router.post("/calculate",               verifyToken, ctrl.calculatePrice);

router.get("/product/:id",              verifyToken, ctrl.getProductPricing);
router.post("/product/:id/base-prices", verifyToken, ctrl.saveBasePrices);
router.delete("/product/:id/base-prices/:priceId", verifyToken, ctrl.deleteSalePrice);
router.post("/product/:id/group-prices",    verifyToken, ctrl.saveGroupPrices);
router.post("/product/:id/quantity-prices", verifyToken, ctrl.saveQuantityPrices);

export default router;
