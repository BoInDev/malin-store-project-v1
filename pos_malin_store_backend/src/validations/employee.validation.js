import Joi from "joi";

export const createEmployeeSchema = Joi.object({
  first_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່",
    "any.required": "ກະລຸນາປ້ອນຊື່",
  }),
  last_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນນາມສະກຸນ",
    "any.required": "ກະລຸນາປ້ອນນາມສະກຸນ",
  }),
  phone_number: Joi.string().max(20).allow(null, "").messages({
    "string.max": "ເບີໂທຍາວເກີນໄປ",
  }),
  password: Joi.string().min(6).required().messages({
    "string.min": "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາປ້ອນລະຫັດຜ່ານ",
  }),
  role_id: Joi.number().integer().positive().required().messages({
    "number.base": "ກະລຸນາເລືອກບົດບາດ",
    "any.required": "ກະລຸນາເລືອກບົດບາດ",
  }),
  depart_id: Joi.number().integer().positive().allow(null),
  position_id: Joi.number().integer().positive().allow(null),
  warehouse_id: Joi.number().integer().positive().allow(null),
});

export const updateEmployeeSchema = Joi.object({
  first_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່",
    "any.required": "ກະລຸນາປ້ອນຊື່",
  }),
  last_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນນາມສະກຸນ",
    "any.required": "ກະລຸນາປ້ອນນາມສະກຸນ",
  }),
  phone_number: Joi.string().max(20).allow(null, ""),
  role_id: Joi.number().integer().positive().required(),
  depart_id: Joi.number().integer().positive().allow(null),
  position_id: Joi.number().integer().positive().allow(null),
  warehouse_id: Joi.number().integer().positive().allow(null),
});

export const resetPasswordSchema = Joi.object({
  new_password: Joi.string().min(6).required().messages({
    "string.min": "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາປ້ອນລະຫັດຜ່ານໃໝ່",
  }),
});