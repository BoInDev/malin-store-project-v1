import Joi from "joi";

export const createDepartSchema = Joi.object({
  depart_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ພະແນກ",
    "any.required": "ກະລຸນາປ້ອນຊື່ພະແນກ",
  }),
});

export const updateDepartSchema = Joi.object({
  depart_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ພະແນກ",
    "any.required": "ກະລຸນາປ້ອນຊື່ພະແນກ",
  }),
});