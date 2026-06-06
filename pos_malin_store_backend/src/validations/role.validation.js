import Joi from "joi";

export const createRoleSchema = Joi.object({
  role_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ບົດບາດ",
    "string.max": "ຊື່ບົດບາດຍາວເກີນໄປ",
    "any.required": "ກະລຸນາປ້ອນຊື່ບົດບາດ",
  }),
});

export const updateRoleSchema = Joi.object({
  role_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ບົດບາດ",
    "any.required": "ກະລຸນາປ້ອນຊື່ບົດບາດ",
  }),
});