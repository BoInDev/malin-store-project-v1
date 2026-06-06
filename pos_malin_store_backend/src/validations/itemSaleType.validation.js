import Joi from "joi";

export const createSaleTypeSchema = Joi.object({
  item_sale_type_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ປະເພດການຂາຍ",
    "string.max": "ຊື່ປະເພດການຂາຍຕ້ອງບໍ່ເກີນ 50 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາປ້ອນຊື່ປະເພດການຂາຍ",
  }),
});

export const updateSaleTypeSchema = Joi.object({
  item_sale_type_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ປະເພດການຂາຍ",
    "string.max": "ຊື່ປະເພດການຂາຍຕ້ອງບໍ່ເກີນ 50 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາປ້ອນຊື່ປະເພດການຂາຍ",
  }),
});
