import { errorResponse } from "../utils/response.util.js";
import { checkPermission } from "../repositories/permission.repository.js";

// ============================================
// Role-based permission helpers
// req.userRole: 1=Admin, 2=Manager, 3=Employee, 4=Customer
// req.userType: "employee" | "customer"
// ============================================

/** Admin only */
export const hasRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.userRole)) {
    return errorResponse(res, "ທ່ານບໍ່ມີສິດດຳເນີນການນີ້", 403);
  }
  next();
};

/** Admin + Manager + Employee (any employee) */
export const isAnyEmployee = (req, res, next) => {
  if (req.userType !== "employee") {
    return errorResponse(res, "ສະເພາະພະນັກງານເທົ່ານັ້ນ", 403);
  }
  next();
};

/** Can perform POS sales (role 1,2,3) */
export const canSell = (req, res, next) => {
  if (req.userType !== "employee") {
    return errorResponse(res, "ສະເພາະພະນັກງານເທົ່ານັ້ນ", 403);
  }
  if (![1, 2, 3].includes(req.userRole)) {
    return errorResponse(res, "ທ່ານບໍ່ມີສິດຂາຍສິນຄ້າ", 403);
  }
  next();
};

/** Can manage stock (role 1,2) */
export const canManageStock = (req, res, next) => {
  if (req.userType !== "employee") {
    return errorResponse(res, "ສະເພາະພະນັກງານເທົ່ານັ້ນ", 403);
  }
  if (![1, 2].includes(req.userRole)) {
    return errorResponse(res, "ທ່ານບໍ່ມີສິດຈັດການ stock", 403);
  }
  next();
};

/** Can manage orders (role 1,2) */
export const canManageOrders = (req, res, next) => {
  if (req.userType !== "employee") {
    return errorResponse(res, "ສະເພາະພະນັກງານເທົ່ານັ້ນ", 403);
  }
  if (![1, 2].includes(req.userRole)) {
    return errorResponse(res, "ທ່ານບໍ່ມີສິດຈັດການຄຳສັ່ງຊື້", 403);
  }
  next();
};

/** Can view reports (role 1,2) */
export const canViewReports = (req, res, next) => {
  if (req.userType !== "employee") {
    return errorResponse(res, "ສະເພາະພະນັກງານເທົ່ານັ້ນ", 403);
  }
  if (![1, 2].includes(req.userRole)) {
    return errorResponse(res, "ທ່ານບໍ່ມີສິດເບິ່ງລາຍງານ", 403);
  }
  next();
};

/** Can manage users/employees (role 1 only) */
export const canManageUsers = (req, res, next) => {
  if (req.userType !== "employee" || req.userRole !== 1) {
    return errorResponse(res, "ສະເພາະ Admin ເທົ່ານັ້ນ", 403);
  }
  next();
};

/** Owner check: allow Admin or the resource owner */
export const isSelfOrAdmin = (idExtractor) => (req, res, next) => {
  const targetId = idExtractor(req);
  if (req.userRole === 1 || req.userId === targetId) {
    return next();
  }
  return errorResponse(res, "ທ່ານບໍ່ມີສິດແກ້ໄຂຂໍ້ມູນຂອງຜູ້ອື່ນ", 403);
};

// ============================================
// Fine-grained DB permission check
// requirePermission("/products", "create")
// Admin (role_id=1) always passes without DB query.
// ============================================
export const requirePermission = (pageFileName, actionKey) => async (req, res, next) => {
  try {
    // Admin bypasses all permission checks
    if (req.userRole === 1) return next();

    const allowed = await checkPermission(
      req.userId,
      req.userType,
      req.userRole,
      pageFileName,
      actionKey
    );

    if (!allowed) {
      return errorResponse(res, "ທ່ານບໍ່ມີສິດດຳເນີນການນີ້", 403);
    }
    next();
  } catch (err) {
    return errorResponse(res, "ກວດສອບສິດບໍ່ສຳເລັດ", 500);
  }
};
