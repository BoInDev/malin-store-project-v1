import Joi from "joi";

const saleDetailSchema = Joi.object({
  item_product_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສິນຄ້າ",
  }),
  quantity: Joi.number().positive().required().messages({
    "number.positive": "ຈຳນວນຕ້ອງຫຼາຍກວ່າ 0",
    "any.required": "ກະລຸນາປ້ອນຈຳນວນ",
  }),
  unit_price: Joi.number().min(0).required().messages({
    "any.required": "ກະລຸນາປ້ອນລາຄາ",
  }),
  discount_amount: Joi.number().min(0).default(0),
});

export const createSaleSchema = Joi.object({
  customer_id: Joi.number().integer().positive().allow(null),
  items: Joi.array().items(saleDetailSchema).min(1).required().messages({
    "array.min": "ຕ້ອງມີສິນຄ້າຢ່າງໜ້ອຍ 1 ລາຍການ",
    "any.required": "ກະລຸນາລະບຸລາຍການສິນຄ້າ",
  }),
  bill_discount_price: Joi.number().min(0).default(0),
  redeem_points: Joi.number().integer().min(0).default(0),
  cash_receive: Joi.number().min(0).default(0),
  transfer_amount: Joi.number().min(0).default(0),
  transfer_reference: Joi.string().max(100).allow(null, ""),
  credit_card: Joi.number().min(0).default(0),
  currency_code_id: Joi.string().max(3).default("LAK"),
  exchange_rate_id: Joi.number().positive().default(1),
  payment_type_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກວິທີຊຳລະ",
  }),
  payment_description: Joi.string().allow(null, ""),
  branch_id: Joi.number().integer().positive().allow(null),
  float_id: Joi.number().integer().positive().allow(null),
  bank_name: Joi.string().max(100).allow(null, ""),
});

export const updatePaymentSchema = Joi.object({
  payment_status_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສະຖານະການຊຳລະ",
  }),
  cash_receive: Joi.number().min(0).default(0),
  credit_card: Joi.number().min(0).default(0),
  payment_description: Joi.string().allow(null, ""),
});

export const cancelSaleSchema = Joi.object({
  description: Joi.string().allow(null, ""),
});

export const confirmOrderSchema = Joi.object({
  warehouse_id: Joi.number().integer().positive().allow(null),
  branch_id: Joi.number().integer().positive().allow(null),
});

export const cartItemSchema = Joi.object({
  item_product_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກສິນຄ້າ",
  }),
  quantity: Joi.number().positive().required().messages({
    "any.required": "ກະລຸນາປ້ອນຈຳນວນ",
  }),
  unit_price: Joi.number().min(0).required().messages({
    "any.required": "ກະລຸນາປ້ອນລາຄາ",
  }),
  discount_amount: Joi.number().min(0).default(0),
});