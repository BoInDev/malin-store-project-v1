import { generateReceiptPdf, generateOrderInvoicePdf, generateShiftReportPdf } from "../services/pdf.service.js";
import { errorResponse } from "../utils/response.util.js";
import * as saleRepo from "../repositories/sale.repository.js";
import * as adminOrderRepo from "../repositories/adminOrder.repository.js";
import * as cashFloatRepo from "../repositories/cashFloat.repository.js";

// GET /api/pdf/sales/:id/receipt
export const downloadSaleReceipt = async (req, res) => {
  try {
    const sale = await saleRepo.findById(req.params.id);
    if (!sale) return errorResponse(res, "ບໍ່ພົບໃບຂາຍ", 404);

    const buffer = await generateReceiptPdf(sale);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="receipt-${sale.sale_bill_number}.pdf"`);
    res.send(buffer);
  } catch (err) {
    return errorResponse(res, err.message || "ສ້າງ PDF ຜິດພາດ", 500);
  }
};

// GET /api/pdf/orders/:id/invoice
export const downloadOrderInvoice = async (req, res) => {
  try {
    const order = await adminOrderRepo.getOrderById(req.params.id);
    if (!order) return errorResponse(res, "ບໍ່ພົບ order", 404);

    const buffer = await generateOrderInvoicePdf(order);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="invoice-${order.sale_bill_number}.pdf"`);
    res.send(buffer);
  } catch (err) {
    return errorResponse(res, err.message || "ສ້າງ PDF ຜິດພາດ", 500);
  }
};

// GET /api/pdf/cash-floats/:id/report
export const downloadShiftReport = async (req, res) => {
  try {
    const floatData = await cashFloatRepo.getFloatSummary(req.params.id);
    const buffer = await generateShiftReportPdf(floatData);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="shift-${req.params.id}.pdf"`);
    res.send(buffer);
  } catch (err) {
    return errorResponse(res, err.message || "ສ້າງ PDF ຜິດພາດ", 500);
  }
};
