import Joi from "joi";

// ============================================
// Province
// ============================================
export const createProvinceSchema = Joi.object({
  province_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ແຂວງ",
    "any.required": "ກະລຸນາປ້ອນຊື່ແຂວງ",
  }),
});

export const updateProvinceSchema = Joi.object({
  province_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ແຂວງ",
    "any.required": "ກະລຸນາປ້ອນຊື່ແຂວງ",
  }),
});

// ============================================
// District
// ============================================
export const createDistrictSchema = Joi.object({
  district_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ເມືອງ",
    "any.required": "ກະລຸນາປ້ອນຊື່ເມືອງ",
  }),
  province_id: Joi.number().integer().positive().required().messages({
    "number.base": "ກະລຸນາເລືອກແຂວງ",
    "any.required": "ກະລຸນາເລືອກແຂວງ",
  }),
});

export const updateDistrictSchema = Joi.object({
  district_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ເມືອງ",
    "any.required": "ກະລຸນາປ້ອນຊື່ເມືອງ",
  }),
  province_id: Joi.number().integer().positive().required().messages({
    "number.base": "ກະລຸນາເລືອກແຂວງ",
    "any.required": "ກະລຸນາເລືອກແຂວງ",
  }),
});

// ============================================
// Village
// ============================================
export const createVillageSchema = Joi.object({
  village_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ບ້ານ",
    "any.required": "ກະລຸນາປ້ອນຊື່ບ້ານ",
  }),
  district_id: Joi.number().integer().positive().required().messages({
    "number.base": "ກະລຸນາເລືອກເມືອງ",
    "any.required": "ກະລຸນາເລືອກເມືອງ",
  }),
  province_id: Joi.number().integer().positive().required().messages({
    "number.base": "ກະລຸນາເລືອກແຂວງ",
    "any.required": "ກະລຸນາເລືອກແຂວງ",
  }),
});

export const updateVillageSchema = Joi.object({
  village_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ບ້ານ",
    "any.required": "ກະລຸນາປ້ອນຊື່ບ້ານ",
  }),
  district_id: Joi.number().integer().positive().required().messages({
    "number.base": "ກະລຸນາເລືອກເມືອງ",
    "any.required": "ກະລຸນາເລືອກເມືອງ",
  }),
  province_id: Joi.number().integer().positive().required().messages({
    "number.base": "ກະລຸນາເລືອກແຂວງ",
    "any.required": "ກະລຸນາເລືອກແຂວງ",
  }),
});