import Joi from "joi";

export const createPackTypeSchema = Joi.object({
  item_pack_type_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ປະເພດຫີບຫໍ່",
    "string.max": "ຊື່ປະເພດຫີບຫໍ່ຕ້ອງບໍ່ເກີນ 50 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາປ້ອນຊື່ປະເພດຫີບຫໍ່",
  }),
});

export const updatePackTypeSchema = Joi.object({
  item_pack_type_name: Joi.string().max(50).required().messages({
    "string.empty": "ກະລຸນາປ້ອນຊື່ປະເພດຫີບຫໍ່",
    "string.max": "ຊື່ປະເພດຫີບຫໍ່ຕ້ອງບໍ່ເກີນ 50 ຕົວອັກສອນ",
    "any.required": "ກະລຸນາປ້ອນຊື່ປະເພດຫີບຫໍ່",
  }),
});
