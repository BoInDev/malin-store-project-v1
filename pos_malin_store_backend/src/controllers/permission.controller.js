import * as permRepo from "../repositories/permission.repository.js";
import { successResponse, errorResponse } from "../utils/response.util.js";

// ============================================
// GET /api/permissions/menu-tree
// ດຶງ menu tree ທັງໝົດ (admin use)
// ============================================
export const getMenuTree = async (req, res) => {
  try {
    const tree = await permRepo.getMenuTree();
    return successResponse(res, "ດຶງ menu tree ສຳເລັດ", tree);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ============================================
// GET /api/permissions/actions
// ດຶງ action list ທັງໝົດ
// ============================================
export const getActions = async (req, res) => {
  try {
    const actions = await permRepo.getActions();
    return successResponse(res, "ດຶງ actions ສຳເລັດ", actions);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ============================================
// GET /api/permissions/roles/:roleId
// ດຶງ permissions ຂອງ role
// ============================================
export const getRolePermissions = async (req, res) => {
  try {
    const { roleId } = req.params;
    const perms = await permRepo.getRolePermissions(parseInt(roleId));
    return successResponse(res, "ດຶງ permissions ສຳເລັດ", perms);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ============================================
// PUT /api/permissions/roles/:roleId
// ບັນທຶກ permissions ຂອງ role (replace all)
// Body: { permissions: [{ page_title_id, action_id, is_allowed }] }
// ============================================
export const saveRolePermissions = async (req, res) => {
  try {
    const { roleId } = req.params;
    const { permissions } = req.body;

    if (!Array.isArray(permissions)) {
      return errorResponse(res, "permissions ຕ້ອງເປັນ array", 400);
    }

    await permRepo.saveRolePermissions(parseInt(roleId), permissions, req.userId);
    return successResponse(res, "ບັນທຶກ permissions ສຳເລັດ");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ============================================
// GET /api/permissions/users/:userId/overrides
// ດຶງ overrides ຂອງ user
// Query: ?user_type=employee|customer
// ============================================
export const getUserOverrides = async (req, res) => {
  try {
    const { userId } = req.params;
    const userType = req.query.user_type || "employee";
    const overrides = await permRepo.getUserOverrides(parseInt(userId), userType);
    return successResponse(res, "ດຶງ overrides ສຳເລັດ", overrides);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ============================================
// PUT /api/permissions/users/:userId/overrides
// ບັນທຶກ overrides ຂອງ user (upsert)
// Body: { user_type, permissions: [{ page_title_id, action_id, is_allowed }] }
// ============================================
export const saveUserOverrides = async (req, res) => {
  try {
    const { userId } = req.params;
    const { user_type = "employee", permissions } = req.body;

    if (!Array.isArray(permissions)) {
      return errorResponse(res, "permissions ຕ້ອງເປັນ array", 400);
    }

    await permRepo.saveUserOverrides(parseInt(userId), user_type, permissions, req.userId);
    return successResponse(res, "ບັນທຶກ overrides ສຳເລັດ");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ============================================
// DELETE /api/permissions/users/:userId/overrides
// Reset overrides ຂອງ user ທຸກອັນ
// Query: ?user_type=employee|customer
// ============================================
export const resetUserOverrides = async (req, res) => {
  try {
    const { userId } = req.params;
    const userType = req.query.user_type || "employee";
    const deleted = await permRepo.resetUserOverrides(parseInt(userId), userType);
    return successResponse(res, "Reset overrides ສຳເລັດ", { deleted });
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ============================================
// GET /api/permissions/me
// ດຶງ effective permissions ຂອງຕົນເອງ (formatted)
// Used by frontend after login to cache permissions
// ============================================
export const getMyPermissions = async (req, res) => {
  try {
    const perms = await permRepo.getMyPermissions(req.userId, req.userType, req.userRole);
    return successResponse(res, "ດຶງ permissions ສຳເລັດ", perms);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};
