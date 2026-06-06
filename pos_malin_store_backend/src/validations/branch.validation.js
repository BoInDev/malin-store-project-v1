import Joi from "joi";

export const createBranchSchema = Joi.object({
  branch_name: Joi.string().max(150).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ສາຂາ",
    "any.required": "ກະລຸນາປ້ອນຊື່ສາຂາ",
  }),
  address: Joi.string().max(500).allow(null, "").optional(),
  village_id: Joi.number().integer().positive().allow(null).optional(),
});

export const updateBranchSchema = Joi.object({
  branch_name: Joi.string().max(150).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ສາຂາ",
    "any.required": "ກະລຸນາປ້ອນຊື່ສາຂາ",
  }),
  address: Joi.string().max(500).allow(null, "").optional(),
  village_id: Joi.number().integer().positive().allow(null).optional(),
});
