import Joi from "joi";

export const createProductSchema = Joi.object({
  item_name: Joi.string().max(200).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ສິນຄ້າ",
    "any.required": "ກະລຸນາປ້ອນຊື່ສິນຄ້າ",
  }),
  item_code: Joi.string().max(50).allow(null, ""),
  barcode: Joi.string().max(100).allow(null, ""),
  item_product_category_id: Joi.number().integer().positive().allow(null),
  item_pack_type_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກປະເພດຫີບຫໍ່",
  }),
  base_item_pack_type_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຫນ່ວຍຖານ",
  }),
  item_value_per_pack: Joi.number().positive().default(1).messages({
    "number.base": "ກະລຸນາປ້ອນຈຳນວນຕໍ່ຫີບຫໍ່",
  }),
  item_sale_type_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກປະເພດການຂາຍ",
  }),
  min_stock_alert: Joi.number().min(0).default(0),
  status_id: Joi.number().integer().valid(1, 2).default(1),
});

export const updateProductSchema = Joi.object({
  item_name: Joi.string().max(200).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ສິນຄ້າ",
    "any.required": "ກະລຸນາປ້ອນຊື່ສິນຄ້າ",
  }),
  item_code: Joi.string().max(50).allow(null, ""),
  barcode: Joi.string().max(100).allow(null, ""),
  item_product_category_id: Joi.number().integer().positive().allow(null),
  item_pack_type_id: Joi.number().integer().positive().required(),
  base_item_pack_type_id: Joi.number().integer().positive().required(),
  item_value_per_pack: Joi.number().positive().default(1),
  item_sale_type_id: Joi.number().integer().positive().required(),
  min_stock_alert: Joi.number().min(0).default(0),
  status_id: Joi.number().integer().valid(1, 2),
});

export const createSalePriceSchema = Joi.object({
  branch_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສາຂາ",
  }),
  selling_price: Joi.number().positive().required().messages({
    "any.required": "ກະລຸນາປ້ອນລາຄາຂາຍ",
    "number.positive": "ລາຄາຂາຍຕ້ອງຫຼາຍກວ່າ 0",
  }),
  discount_price: Joi.number().min(0).default(0),
  effective_date_from: Joi.date().allow(null),
  effective_date_to: Joi.date().allow(null),
});