import { errorResponse } from "../utils/response.util.js";

// ============================================
// ກວດສອບວ່າເປັນ customer
// ໃຊ້ຫຼັງ verifyToken
// ============================================
const isCustomer = (req, res, next) => {
  if (req.userType !== "customer") {
    return errorResponse(res, "ສະເພາະລູກຄ້າເທົ່ານັ້ນ", 403);
  }
  next();
};

// ============================================
// ກວດສອບວ່າ resource ເປັນຂອງ customer ປັດຈຸບັນ
// ໃຊ້ສຳລັບເຊັກ orders, addresses ຂອງຕົນເອງ
// ============================================
const checkCustomerOwnership = (req, res, next) => {
  // customer_id ມາຈາກ JWT (ບໍ່ແມ່ນຈາກ params/body)
  // → ປ້ອງກັນຄົນຮ້າຍປ່ຽນ ID ເພື່ອເບິ່ງຂໍ້ມູນຄົນອື່ນ
  if (!req.userId) {
    return errorResponse(res, "ບໍ່ມີສິດເຂົ້າເຖິງ", 403);
  }
  req.customerId = req.userId;
  next();
};

const customerAuth = {
  isCustomer,
  checkCustomerOwnership,
};

export default customerAuth;
