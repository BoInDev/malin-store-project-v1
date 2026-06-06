import Joi from "joi";

export const createPositionSchema = Joi.object({
  position_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ຕຳແໜ່ງ",
    "any.required": "ກະລຸນາປ້ອນຊື່ຕຳແໜ່ງ",
  }),
});

export const updatePositionSchema = Joi.object({
  position_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ຕຳແໜ່ງ",
    "any.required": "ກະລຸນາປ້ອນຊື່ຕຳແໜ່ງ",
  }),
});