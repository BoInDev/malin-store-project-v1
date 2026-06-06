import { errorResponse } from "../utils/response.util.js";

// ============================================
// Joi Validation Middleware
// ============================================
const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error } = schema.validate(req[property], { abortEarly: false });
    if (error) {
      const errors = error.details.map((detail) => detail.message);
      return errorResponse(res, "ຂໍ້ມູນບໍ່ຖືກຕ້ອງ", 422, errors);
    }
    next();
  };
};

export default validate;
