import Joi from "joi";

export const createCustomerSchema = Joi.object({
  first_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່",
    "any.required": "ກະລຸນາປ້ອນຊື່",
  }),
  last_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນນາມສະກຸນ",
    "any.required": "ກະລຸນາປ້ອນນາມສະກຸນ",
  }),
  phone_number: Joi.string().max(20).required().messages({
    "string.empty": "ກະລຸນາປ້ອນເບີໂທ",
    "any.required": "ກະລຸນາປ້ອນເບີໂທ",
  }),
  password: Joi.string().min(6).allow(null, "").messages({
    "string.min": "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ",
  }),
  points: Joi.number().integer().min(0).default(0),
});

export const updateCustomerSchema = Joi.object({
  first_name: Joi.string().max(50).required(),
  last_name: Joi.string().max(50).required(),
  phone_number: Joi.string().max(20).required(),
  points: Joi.number().integer().min(0),
});

export const updatePointsSchema = Joi.object({
  points: Joi.number().integer().required().messages({
    "any.required": "ກະລຸນາປ້ອນຄະແນນ",
  }),
  action: Joi.string().valid("add", "subtract", "set").default("add"),
});

export const resetPasswordSchema = Joi.object({
  new_password: Joi.string().min(6).required().messages({
    "string.empty": "ກະລຸນາປ້ອນລະຫັດຜ່ານໃໝ່",
    "any.required": "ກະລຸນາປ້ອນລະຫັດຜ່ານໃໝ່",
    "string.min": "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ",
  }),
});