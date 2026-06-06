import { verifyAccessToken } from "../utils/jwt.util.js";
import { errorResponse } from "../utils/response.util.js";

// ============================================
// Verify Access Token Middleware
// ============================================
const verifyToken = (req, res, next) => {
  // ເອົາ token ຈາກ header Authorization: Bearer <token>
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return errorResponse(res, "ບໍ່ພົບ Token, ກະລຸນາເຂົ້າສູ່ລະບົບ", 401);
  }

  try {
    const decoded = verifyAccessToken(token);
    req.userId = decoded.id;
    req.userRole = decoded.role_id;
    req.userType = decoded.user_type; // "employee" ຫຼື "customer"
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return errorResponse(res, "Token ໝົດອາຍຸແລ້ວ, ກະລຸນາ refresh token", 401);
    }
    return errorResponse(res, "Token ບໍ່ຖືກຕ້ອງ", 401);
  }
};

// ============================================
// Check Role Middleware
// ============================================
// Role IDs: 1=SystemAdmin, 2=BranchManager, 3=StockClerk, 5=Owner,
//            6=WarehouseManager, 7=Cashier, 8=CustomerService
const ROLES = {
  SYSTEM_ADMIN:      1,
  BRANCH_MANAGER:    2,
  STOCK_CLERK:       3,
  OWNER:             5,
  WAREHOUSE_MANAGER: 6,
  CASHIER:           7,
  CUSTOMER_SERVICE:  8,
};

const isAdmin = (req, res, next) => {
  if (req.userRole !== ROLES.SYSTEM_ADMIN) {
    return errorResponse(res, "ທ່ານບໍ່ມີສິດ, ຕ້ອງເປັນ System Admin", 403);
  }
  next();
};

// Branch Manager + Warehouse Manager + System Admin can approve/manage operations
const isManager = (req, res, next) => {
  const managerRoles = [ROLES.SYSTEM_ADMIN, ROLES.BRANCH_MANAGER, ROLES.WAREHOUSE_MANAGER];
  if (!managerRoles.includes(req.userRole)) {
    return errorResponse(res, "ທ່ານບໍ່ມີສິດ, ຕ້ອງເປັນ Manager ຂຶ້ນໄປ", 403);
  }
  next();
};

// All store staff except Owner (view-only) and Customer
const isStoreStaff = (req, res, next) => {
  const staffRoles = [
    ROLES.SYSTEM_ADMIN, ROLES.BRANCH_MANAGER, ROLES.STOCK_CLERK,
    ROLES.WAREHOUSE_MANAGER, ROLES.CASHIER, ROLES.CUSTOMER_SERVICE,
  ];
  if (!staffRoles.includes(req.userRole)) {
    return errorResponse(res, "ທ່ານບໍ່ມີສິດ", 403);
  }
  next();
};

const isEmployee = (req, res, next) => {
  if (req.userType !== "employee") {
    return errorResponse(res, "ສະເພາະພະນັກງານເທົ່ານັ້ນ", 403);
  }
  next();
};

const authJwt = {
  verifyToken,
  isAdmin,
  isManager,
  isEmployee,
  isStoreStaff,
  ROLES,
};

export default authJwt;
