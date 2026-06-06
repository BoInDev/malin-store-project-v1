import Joi from "joi";

export const createSupplierSchema = Joi.object({
  supplier_name: Joi.string().max(200).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ຜູ້ສະໜອງ",
    "any.required": "ກະລຸນາປ້ອນຊື່ຜູ້ສະໜອງ",
  }),
  supplier_code: Joi.string().max(50).allow(null, ""),
  phone_number: Joi.string().max(20).allow(null, ""),
  email: Joi.string().email().max(100).allow(null, "").messages({
    "string.email": "ຮູບແບບອີເມລບໍ່ຖືກຕ້ອງ",
  }),
  address: Joi.string().allow(null, ""),
});

export const updateSupplierSchema = Joi.object({
  supplier_name: Joi.string().max(200).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ຜູ້ສະໜອງ",
    "any.required": "ກະລຸນາປ້ອນຊື່ຜູ້ສະໜອງ",
  }),
  supplier_code: Joi.string().max(50).allow(null, ""),
  phone_number: Joi.string().max(20).allow(null, ""),
  email: Joi.string().email().max(100).allow(null, "").messages({
    "string.email": "ຮູບແບບອີເມລບໍ່ຖືກຕ້ອງ",
  }),
  address: Joi.string().allow(null, ""),
});

export const addSupplierProductSchema = Joi.object({
  product_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສິນຄ້າ",
  }),
  supplier_product_code: Joi.string().max(50).allow(null, ""),
  lead_time_days: Joi.number().integer().min(0).default(0),
  buying_status: Joi.string().valid("active", "inactive").default("active"),
});

export const addSupplierCostSchema = Joi.object({
  product_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສິນຄ້າ",
  }),
  cost_price: Joi.number().positive().required().messages({
    "number.positive": "ລາຄາຕ້ອງຫຼາຍກວ່າ 0",
    "any.required": "ກະລຸນາປ້ອນລາຄາຕົ້ນທຶນ",
  }),
  currency_code: Joi.string().max(3).default("LAK"),
  effective_date: Joi.date().required().messages({
    "any.required": "ກະລຸນາປ້ອນວັນທີມີຜົນ",
  }),
});