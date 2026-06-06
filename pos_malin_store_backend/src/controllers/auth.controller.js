import * as authRepo from "../repositories/auth.repository.js";
import { successResponse, errorResponse } from "../utils/response.util.js";
import { comparePassword, hashPassword } from "../utils/bcrypt.util.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.util.js";

// Customer role_id default
const CUSTOMER_ROLE_ID = 4;

// ============================================
// POST /api/auth/register/employee
// ສ້າງບັນຊີພະນັກງານ (Admin only)
// Body: { first_name, last_name, phone_number, password,
//         confirm_password, role_id, depart_id, position_id }
// ============================================
export const registerEmployee = async (req, res, next) => {
  try {
    const {
      first_name,
      last_name,
      phone_number,
      password,
      role_id,
      depart_id,
      position_id,
    } = req.body;

    // ກວດເບີໂທຊ້ຳ
    const exists = await authRepo.findEmployeeByPhone(phone_number);
    if (exists) {
      return errorResponse(res, "ເບີໂທນີ້ຖືກໃຊ້ງານແລ້ວ", 409);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // ສ້າງ employee
    const employee = await authRepo.createEmployee({
      first_name,
      last_name,
      phone_number,
      password: hashedPassword,
      role_id,
      depart_id: depart_id || null,
      position_id: position_id || null,
      created_by: req.userId || null,
    });

    // ດຶງຂໍ້ມູນພ້ອມ relations
    const created = await authRepo.findEmployeeById(employee.employee_id);

    return successResponse(res, "ລົງທະບຽນພະນັກງານສຳເລັດ", created, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/auth/register/customer
// ສ້າງບັນຊີລູກຄ້າ (Public หรือ Employee)
// Body: { first_name, last_name, phone_number, password, confirm_password }
// ============================================
export const registerCustomer = async (req, res, next) => {
  try {
    const { first_name, last_name, phone_number, password } = req.body;

    // ກວດເບີໂທຊ້ຳ
    const exists = await authRepo.findCustomerByPhone(phone_number);
    if (exists) {
      return errorResponse(res, "ເບີໂທນີ້ຖືກໃຊ້ງານແລ້ວ", 409);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // ສ້າງ customer
    const customer = await authRepo.createCustomer({
      first_name,
      last_name,
      phone_number,
      password: hashedPassword,
      role_id: CUSTOMER_ROLE_ID,
      points: 0,
      created_by: req.userId || null,
    });

    // ດຶງຂໍ້ມູນພ້ອມ relations
    const created = await authRepo.findCustomerById(customer.customer_id);

    return successResponse(res, "ລົງທະບຽນລູກຄ້າສຳເລັດ", created, 201);
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/auth/login
// Body: { phone_number, password, user_type }
// ============================================
export const login = async (req, res, next) => {
  try {
    const { phone_number, password, user_type = "employee" } = req.body;

    let user;
    let userPayload;

    if (user_type === "employee") {
      user = await authRepo.findEmployeeByPhone(phone_number);
      if (!user) {
        return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນພະນັກງານ", 404);
      }
      userPayload = {
        id: user.employee_id,
        role_id: user.role_id,
        user_type: "employee",
      };
    } else {
      user = await authRepo.findCustomerByPhone(phone_number);
      if (!user) {
        return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນລູກຄ້າ", 404);
      }
      userPayload = {
        id: user.customer_id,
        role_id: user.role_id,
        user_type: "customer",
      };
    }

    // ກວດ password
    if (!user.password) {
      return errorResponse(res, "ບັນຊີນີ້ຍັງບໍ່ໄດ້ຕັ້ງລະຫັດຜ່ານ", 400);
    }

    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      return errorResponse(res, "ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ", 401);
    }

    // ສ້າງ Tokens
    const accessToken = generateAccessToken(userPayload);
    const refreshToken = generateRefreshToken(userPayload);

    // Set httpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7d
    });

    // ບໍ່ສົ່ງ password ໃນ response
    const userData = user.toJSON();
    delete userData.password;

    return successResponse(res, "ເຂົ້າສູ່ລະບົບສຳເລັດ", {
      accessToken,
      user: userData,
    });
  } catch (err) {
    next(err);
  }
};

// ============================================
// POST /api/auth/refresh-token
// ============================================
export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return errorResponse(res, "ບໍ່ພົບ Refresh Token, ກະລຸນາເຂົ້າສູ່ລະບົບໃໝ່", 401);
    }

    const decoded = verifyRefreshToken(token);

    // ກວດ user ຍັງມີຢູ່
    let user;
    if (decoded.user_type === "employee") {
      user = await authRepo.findEmployeeById(decoded.id);
    } else {
      user = await authRepo.findCustomerById(decoded.id);
    }

    if (!user) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຜູ້ໃຊ້", 404);
    }

    const newAccessToken = generateAccessToken({
      id: decoded.id,
      role_id: decoded.role_id,
      user_type: decoded.user_type,
    });

    return successResponse(res, "ໄດ້ຮັບ Token ໃໝ່ສຳເລັດ", {
      accessToken: newAccessToken,
    });
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return errorResponse(res, "Refresh Token ໝົດອາຍຸ, ກະລຸນາເຂົ້າສູ່ລະບົບໃໝ່", 401);
    }
    if (err.name === "JsonWebTokenError") {
      return errorResponse(res, "Refresh Token ບໍ່ຖືກຕ້ອງ", 401);
    }
    next(err);
  }
};

// ============================================
// POST /api/auth/logout
// ============================================
export const logout = async (req, res, next) => {
  try {
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    return successResponse(res, "ອອກຈາກລະບົບສຳເລັດ");
  } catch (err) {
    next(err);
  }
};

// ============================================
// GET /api/auth/me
// ============================================
export const getMe = async (req, res, next) => {
  try {
    let user;
    if (req.userType === "employee") {
      user = await authRepo.findEmployeeById(req.userId);
    } else {
      user = await authRepo.findCustomerById(req.userId);
    }

    if (!user) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຜູ້ໃຊ້", 404);
    }

    return successResponse(res, "ດຶງຂໍ້ມູນສຳເລັດ", user);
  } catch (err) {
    next(err);
  }
};

// ============================================
// PUT /api/auth/change-password
// Body: { old_password, new_password, confirm_password }
// ============================================
export const changePassword = async (req, res, next) => {
  try {
    const { old_password, new_password } = req.body;

    // ດຶງ user ພ້ອມ password (ຕ້ອງດຶງໂດຍກົງ ບໍ່ exclude password)
    let user;
    if (req.userType === "employee") {
      user = await authRepo.findEmployeeByPhone(
        (await authRepo.findEmployeeById(req.userId))?.phone_number
      );
    } else {
      user = await authRepo.findCustomerByPhone(
        (await authRepo.findCustomerById(req.userId))?.phone_number
      );
    }

    if (!user) {
      return errorResponse(res, "ບໍ່ພົບຂໍ້ມູນຜູ້ໃຊ້", 404);
    }

    // ກວດລະຫັດຜ່ານເກົ່າ
    const isValid = await comparePassword(old_password, user.password);
    if (!isValid) {
      return errorResponse(res, "ລະຫັດຜ່ານເກົ່າບໍ່ຖືກຕ້ອງ", 400);
    }

    const hashedPassword = await hashPassword(new_password);

    if (req.userType === "employee") {
      await authRepo.updateEmployeePassword(req.userId, hashedPassword);
    } else {
      await authRepo.updateCustomerPassword(req.userId, hashedPassword);
    }

    return successResponse(res, "ປ່ຽນລະຫັດຜ່ານສຳເລັດ");
  } catch (err) {
    next(err);
  }
};