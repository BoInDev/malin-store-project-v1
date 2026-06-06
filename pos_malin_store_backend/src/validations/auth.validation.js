import Joi from "joi";

export const loginSchema = Joi.object({
  phone_number: Joi.string().required().messages({
    "string.empty": "ກະລຸນາປ້ອນເບີໂທ",
    "any.required": "ກະລຸນາປ້ອນເບີໂທ",
  }),
  password: Joi.string().min(4).required().messages({
    "string.empty": "ກະລຸນາປ້ອນລະຫັດຜ່ານ",
    "string.min": "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 4 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາປ້ອນລະຫັດຜ່ານ",
  }),
  user_type: Joi.string().valid("employee", "customer").default("employee").messages({
    "any.only": "ປະເພດຜູ້ໃຊ້ຕ້ອງເປັນ employee ຫຼື customer",
  }),
});

// ============================================
// Register Employee
// ============================================
export const registerEmployeeSchema = Joi.object({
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
  password: Joi.string().min(6).required().messages({
    "string.min": "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາປ້ອນລະຫັດຜ່ານ",
  }),
  confirm_password: Joi.string()
    .valid(Joi.ref("password"))
    .required()
    .messages({
      "any.only": "ລະຫັດຜ່ານຢືນຢັນບໍ່ກົງກັນ",
      "any.required": "ກະລຸນາຢືນຢັນລະຫັດຜ່ານ",
    }),
  role_id: Joi.number().integer().positive().required().messages({
    "number.base": "ກະລຸນາເລືອກບົດບາດ",
    "any.required": "ກະລຸນາເລືອກບົດບາດ",
  }),
  depart_id: Joi.number().integer().positive().allow(null),
  position_id: Joi.number().integer().positive().allow(null),
});

// ============================================
// Register Customer
// ============================================
export const registerCustomerSchema = Joi.object({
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
  password: Joi.string().min(6).required().messages({
    "string.min": "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາປ້ອນລະຫັດຜ່ານ",
  }),
  confirm_password: Joi.string()
    .valid(Joi.ref("password"))
    .required()
    .messages({
      "any.only": "ລະຫັດຜ່ານຢືນຢັນບໍ່ກົງກັນ",
      "any.required": "ກະລຸນາຢືນຢັນລະຫັດຜ່ານ",
    }),
});

export const changePasswordSchema = Joi.object({
  old_password: Joi.string().required().messages({
    "any.required": "ກະລຸນາປ້ອນລະຫັດຜ່ານເກົ່າ",
  }),
  new_password: Joi.string().min(6).required().messages({
    "string.min": "ລະຫັດຜ່ານໃໝ່ຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາປ້ອນລະຫັດຜ່ານໃໝ່",
  }),
  confirm_password: Joi.string()
    .valid(Joi.ref("new_password"))
    .required()
    .messages({
      "any.only": "ລະຫັດຜ່ານຢືນຢັນບໍ່ກົງກັນ",
      "any.required": "ກະລຸນາຢືນຢັນລະຫັດຜ່ານ",
    }),
});