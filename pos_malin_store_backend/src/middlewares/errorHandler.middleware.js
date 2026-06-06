import { errorResponse } from "../utils/response.util.js";

// ============================================
// Global Error Handler
// ============================================
const errorHandler = (err, req, res, next) => {
  console.error("❌ Error:", err.message);
  console.error(err.stack);

  // Sequelize validation error
  if (err.name === "SequelizeValidationError") {
    const errors = err.errors.map((e) => e.message);
    return errorResponse(res, "ຂໍ້ມູນບໍ່ຖືກຕ້ອງ", 422, errors);
  }

  // Sequelize unique constraint error
  if (err.name === "SequelizeUniqueConstraintError") {
    return errorResponse(res, "ຂໍ້ມູນຊ້ຳກັນ, ກະລຸນາກວດສອບ", 409);
  }

  // Sequelize foreign key constraint error
  if (err.name === "SequelizeForeignKeyConstraintError") {
    // errno 1451 = DELETE blocked (row is referenced by another table)
    // errno 1452 = INSERT/UPDATE blocked (referenced row does not exist)
    const errno = err.parent?.errno;
    if (errno === 1452) {
      return errorResponse(res, "ຂໍ້ມູນທີ່ອ້າງອີງບໍ່ພົບ, ກະລຸນາກວດສອບ role, ຕຳແໜ່ງ, ພະແນກ", 422);
    }
    return errorResponse(res, "ບໍ່ສາມາດດຳເນີນການໄດ້, ມີການອ້າງອີງຂໍ້ມູນ", 409);
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return errorResponse(res, "Token ບໍ່ຖືກຕ້ອງ", 401);
  }

  if (err.name === "TokenExpiredError") {
    return errorResponse(res, "Token ໝົດອາຍຸແລ້ວ", 401);
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === "development" ? err.message : "ເກີດຂໍ້ຜິດພາດພາຍໃນລະບົບ";

  return errorResponse(res, message, statusCode);
};

export default errorHandler;
