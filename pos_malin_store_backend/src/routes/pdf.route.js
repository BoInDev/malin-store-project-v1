import express from "express";
import authJwt from "../middlewares/authJwt.middleware.js";
import * as pdfCtrl from "../controllers/pdf.controller.js";

const router = express.Router();
const { verifyToken, isEmployee } = authJwt;

// ດາວໂຫຼດ receipt ໃບຂາຍ POS
router.get("/sales/:id/receipt", verifyToken, isEmployee, pdfCtrl.downloadSaleReceipt);

// ດາວໂຫຼດ invoice ຄຳສັ່ງຊື້ online
router.get("/orders/:id/invoice", verifyToken, isEmployee, pdfCtrl.downloadOrderInvoice);

// ດາວໂຫຼດລາຍງານ shift
router.get("/cash-floats/:id/report", verifyToken, isEmployee, pdfCtrl.downloadShiftReport);

export default router;
