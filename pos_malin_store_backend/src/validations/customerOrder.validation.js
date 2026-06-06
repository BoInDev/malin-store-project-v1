import Joi from "joi";

// ============================================
// Validate ການສ້າງຄຳສັ່ງຊື້
// ============================================
export const createOrderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        item_product_id: Joi.number().integer().required().messages({
          "any.required": "ກະລຸນາລະບຸລະຫັດສິນຄ້າ",
          "number.base": "ລະຫັດສິນຄ້າຕ້ອງເປັນຕົວເລກ",
        }),
        quantity: Joi.number().min(0.01).required().messages({
          "any.required": "ກະລຸນາລະບຸຈຳນວນ",
          "number.min": "ຈຳນວນຕ້ອງຫຼາຍກວ່າ 0",
        }),
        unit_price: Joi.number().min(0).optional(),
        discount_amount: Joi.number().min(0).default(0),
      })
    )
    .min(1)
    .required()
    .messages({
      "array.min": "ກະຕ່າຕ້ອງມີຢ່າງໜ້ອຍ 1 ສິນຄ້າ",
      "any.required": "ກະລຸນາສົ່ງລາຍການສິນຄ້າ",
    }),
  payment_type_id: Joi.number().integer().required().messages({
    "any.required": "ກະລຸນາເລືອກວິທີຊຳລະ",
  }),
  vat_id: Joi.number().min(0).max(100).default(0),
  bill_discount_price: Joi.number().min(0).default(0),
  payment_description: Joi.string().allow("", null).optional(),
  shipping_address: Joi.string().allow("", null).optional(),
});

// ============================================
// Validate ປ່ຽນລະຫັດຜ່ານ
// ============================================
export const changePasswordSchema = Joi.object({
  current_password: Joi.string().required().messages({
    "any.required": "ກະລຸນາປ້ອນລະຫັດປະຈຸບັນ",
  }),
  new_password: Joi.string().min(6).required().messages({
    "string.min": "ລະຫັດໃໝ່ຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວ",
    "any.required": "ກະລຸນາປ້ອນລະຫັດໃໝ່",
  }),
});

// ============================================
// Validate ແກ້ໄຂໂປຣໄຟລ໌
// ============================================
export const updateProfileSchema = Joi.object({
  first_name: Joi.string().min(1).max(50).optional(),
  last_name: Joi.string().min(1).max(50).optional(),
  phone_number: Joi.string()
    .pattern(/^[0-9-]+$/)
    .min(8)
    .max(20)
    .optional()
    .messages({
      "string.pattern.base": "ເບີໂທຕ້ອງເປັນຕົວເລກເທົ່ານັ້ນ",
    }),
});
