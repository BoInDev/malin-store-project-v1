import Joi from "joi";

const MIN_FLOAT = 1_000;        // ໃບໜ້ອຍສຸດ 1,000 ກີບ
const MAX_FLOAT = 100_000_000;  // ສູງສຸດ 100 ລ້ານກີບ

export const openFloatSchema = Joi.object({
  open_amount: Joi.number()
    .integer()
    .min(MIN_FLOAT)
    .max(MAX_FLOAT)
    .required()
    .messages({
      "number.base":    "ຈຳນວນເງິນຕ້ອງເປັນຕົວເລກ",
      "number.integer": "ຈຳນວນເງິນຕ້ອງເປັນຈຳນວນເຕັມ (ບໍ່ມີທົດສະນິຍົມ)",
      "number.min":     `ຈຳນວນເງິນເປີດ shift ຕ້ອງຢ່າງໜ້ອຍ ${MIN_FLOAT.toLocaleString()} ກີບ`,
      "number.max":     `ຈຳນວນເງິນສູງສຸດ ${MAX_FLOAT.toLocaleString()} ກີບ`,
      "any.required":   "ກະລຸນາໃສ່ຈຳນວນເງິນເປີດ shift",
    }),
  note: Joi.string().allow("", null).optional(),
});

export const closeFloatSchema = Joi.object({
  close_amount: Joi.number()
    .integer()
    .min(0)
    .max(MAX_FLOAT)
    .required()
    .messages({
      "number.base":    "ຈຳນວນເງິນຕ້ອງເປັນຕົວເລກ",
      "number.integer": "ຈຳນວນເງິນຕ້ອງເປັນຈຳນວນເຕັມ",
      "number.max":     `ຈຳນວນເງິນສູງສຸດ ${MAX_FLOAT.toLocaleString()} ກີບ`,
      "any.required":   "ກະລຸນາໃສ່ຈຳນວນເງິນປິດ shift",
    }),
  note: Joi.string().allow("", null).optional(),
});
