import express from "express";
import * as permCtrl from "../controllers/permission.controller.js";
import authJwt from "../middlewares/authJwt.middleware.js";

const router = express.Router();

// Public-to-auth: any logged-in user can fetch their own permissions
router.get("/me", authJwt.verifyToken, permCtrl.getMyPermissions);

// Reference data (any authenticated employee can read)
router.get("/menu-tree", authJwt.verifyToken, permCtrl.getMenuTree);
router.get("/actions", authJwt.verifyToken, permCtrl.getActions);

// Role permission management (Admin only)
router.get("/roles/:roleId", authJwt.verifyToken, authJwt.isAdmin, permCtrl.getRolePermissions);
router.put("/roles/:roleId", authJwt.verifyToken, authJwt.isAdmin, permCtrl.saveRolePermissions);

// User override management (Admin only)
router.get("/users/:userId/overrides", authJwt.verifyToken, authJwt.isAdmin, permCtrl.getUserOverrides);
router.put("/users/:userId/overrides", authJwt.verifyToken, authJwt.isAdmin, permCtrl.saveUserOverrides);
router.delete("/users/:userId/overrides", authJwt.verifyToken, authJwt.isAdmin, permCtrl.resetUserOverrides);

export default router;
