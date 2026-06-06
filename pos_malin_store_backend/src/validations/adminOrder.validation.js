import Joi from "joi";

export const confirmOrderSchema = Joi.object({
  warehouse_id: Joi.number().integer().positive().required().messages({
    "any.required": "ກະລຸນາເລືອກຄັງສິນຄ້າ",
    "number.positive": "warehouse_id ບໍ່ຖືກຕ້ອງ",
  }),
});

export const cancelOrderSchema = Joi.object({
  reason: Joi.string().allow(null, ""),
});
