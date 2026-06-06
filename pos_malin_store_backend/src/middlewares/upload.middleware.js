import { errorResponse } from "../utils/response.util.js";

// ============================================
// Multer Upload Error Handler Middleware
// ============================================
const handleUpload = (uploadMiddleware) => {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return errorResponse(res, "ໄຟລ໌ໃຫຍ່ເກີນໄປ, ອະນຸຍາດສູງສຸດ 5MB", 400);
        }
        return errorResponse(res, err.message || "ເກີດຂໍ້ຜິດພາດໃນການອັບໂຫຼດໄຟລ໌", 400);
      }
      next();
    });
  };
};

export default handleUpload;
