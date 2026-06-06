import Joi from "joi";

export const createCategorySchema = Joi.object({
  item_product_category_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ປະເພດສິນຄ້າ",
    "any.required": "ກະລຸນາປ້ອນຊື່ປະເພດສິນຄ້າ",
  }),
});

export const updateCategorySchema = Joi.object({
  item_product_category_name: Joi.string().max(100).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ປະເພດສິນຄ້າ",
    "any.required": "ກະລຸນາປ້ອນຊື່ປະເພດສິນຄ້າ",
  }),
});