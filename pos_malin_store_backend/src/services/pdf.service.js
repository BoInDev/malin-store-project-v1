import PDFDocument from "pdfkit";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
// NotoSansLao variable TTF — full charset (Lao + Latin + digits)
const FONT_REGULAR = resolve(__dirname, "../assets/fonts/NotoSansLao-Regular.ttf");
const FONT_BOLD    = resolve(__dirname, "../assets/fonts/NotoSansLao-Bold.ttf");

// ============================================
// Helper — write PDF to buffer
// ============================================
function buildBuffer(fn) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: "A4" });
    doc.registerFont("Regular", FONT_REGULAR);
    doc.registerFont("Bold",    FONT_BOLD);
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    fn(doc);
    doc.end();
  });
}

function line(doc) {
  doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke().moveDown(0.3);
}

function row(doc, label, value, bold = false) {
  const y = doc.y;
  doc.font(bold ? "Bold" : "Regular");
  doc.text(label, 40, y, { width: 300 });
  doc.text(String(value), 340, y, { width: 215, align: "right" });
  doc.moveDown(0.4);
}

// ============================================
// Sale Receipt PDF
// ============================================
export async function generateReceiptPdf(sale) {
  return buildBuffer((doc) => {
    doc.font("Bold").fontSize(16).text("Malin POS — ໃບຮັບເງິນ", { align: "center" });
    doc.font("Regular").fontSize(10).moveDown(0.5);
    doc.text(`ເລກໃບ: ${sale.sale_bill_number}`, { align: "center" });
    doc.text(`ວັນທີ: ${new Date(sale.add_date).toLocaleString("lo-LA")}`, { align: "center" });
    doc.moveDown(0.5);
    line(doc);

    if (sale.customer) {
      doc.font("Regular").fontSize(10);
      doc.text(`ລູກຄ້າ: ${sale.customer.first_name} ${sale.customer.last_name}`);
      doc.text(`ໂທ: ${sale.customer.phone_number || "-"}`);
      doc.moveDown(0.3);
    }

    line(doc);

    // Items header
    const hy = doc.y;
    doc.font("Bold").fontSize(10);
    doc.text("ລາຍການ", 40, hy, { width: 200 });
    doc.text("ຈຳນວນ", 240, hy, { width: 80, align: "right" });
    doc.text("ລາຄາ/ໜ່ວຍ", 320, hy, { width: 100, align: "right" });
    doc.text("ລວມ", 420, hy, { width: 135, align: "right" });
    doc.moveDown(0.5);
    line(doc);

    // Items
    doc.font("Regular").fontSize(9);
    for (const d of sale.details || []) {
      const y = doc.y;
      doc.text(d.product?.item_name || `Item ${d.item_product_id}`, 40, y, { width: 195 });
      doc.text(String(d.quantity), 240, y, { width: 75, align: "right" });
      doc.text(Number(d.unit_price).toLocaleString(), 320, y, { width: 95, align: "right" });
      doc.text(Number(d.total_price).toLocaleString(), 420, y, { width: 135, align: "right" });
      doc.moveDown(0.5);
    }

    line(doc);
    doc.moveDown(0.2);
    row(doc, "ລວມກ່ອນສ່ວນຫຼຸດ", `${Number(sale.total_bill).toLocaleString()} ກີບ`);
    if (parseFloat(sale.bill_discount_price || 0) > 0)
      row(doc, "ສ່ວນຫຼຸດ", `-${Number(sale.bill_discount_price).toLocaleString()} ກີບ`);
    if (parseFloat(sale.vat_id || 0) > 0)
      row(doc, `VAT (${sale.vat_id}%)`, `${Number(sale.netsale_values - sale.total_bill).toLocaleString()} ກີບ`);
    line(doc);
    row(doc, "ຍອດທີ່ຕ້ອງຊຳລະ", `${Number(sale.grand_total_price).toLocaleString()} ກີບ`, true);
    row(doc, "ຮັບເງິນ", `${Number(sale.cash_receive || 0).toLocaleString()} ກີບ`);
    row(doc, "ທອນ", `${Number(sale.billing_price || 0).toLocaleString()} ກີບ`);

    doc.moveDown(1);
    doc.font("Regular").fontSize(9).fillColor("#888");
    doc.text("ຂອບໃຈທີ່ໃຊ້ບໍລິການ Malin POS", { align: "center" });
  });
}

// ============================================
// Customer Order Invoice PDF
// ============================================
export async function generateOrderInvoicePdf(order) {
  const statusMap = { 0: "ຍົກເລີກ", 1: "ລໍຖ້າ", 2: "ຢືນຢັນ", 3: "ກຳລັງສົ່ງ", 4: "ສຳເລັດ" };

  return buildBuffer((doc) => {
    doc.font("Bold").fontSize(16).text("Malin POS — ໃບສັ່ງຊື້ Online", { align: "center" });
    doc.font("Regular").fontSize(10).moveDown(0.5);
    doc.text(`ເລກ: ${order.sale_bill_number}`, { align: "center" });
    doc.text(`ສະຖານະ: ${statusMap[order.status_bill_id] || "-"}`, { align: "center" });
    doc.text(`ວັນທີ: ${new Date(order.add_date).toLocaleString("lo-LA")}`, { align: "center" });
    doc.moveDown(0.5);
    line(doc);

    if (order.customer) {
      doc.text(`ລູກຄ້າ: ${order.customer.first_name} ${order.customer.last_name}`);
      doc.text(`ໂທ: ${order.customer.phone_number || "-"}`);
      doc.moveDown(0.3);
    }
    line(doc);

    const hy = doc.y;
    doc.font("Bold").fontSize(10);
    doc.text("ສິນຄ້າ", 40, hy, { width: 240 });
    doc.text("ຈຳນວນ", 280, hy, { width: 80, align: "right" });
    doc.text("ລາຄາ", 360, hy, { width: 90, align: "right" });
    doc.text("ລວມ", 450, hy, { width: 105, align: "right" });
    doc.moveDown(0.5);
    line(doc);

    doc.font("Regular").fontSize(9);
    for (const d of order.details || []) {
      const y = doc.y;
      doc.text(d.product?.item_name || `Item ${d.item_product_id}`, 40, y, { width: 235 });
      doc.text(String(d.quantity), 280, y, { width: 75, align: "right" });
      doc.text(Number(d.unit_price).toLocaleString(), 355, y, { width: 90, align: "right" });
      doc.text(Number(d.total_price).toLocaleString(), 445, y, { width: 110, align: "right" });
      doc.moveDown(0.5);
    }

    line(doc);
    doc.moveDown(0.2);
    row(doc, "ຍອດທັງໝົດ", `${Number(order.grand_total_price).toLocaleString()} ກີບ`, true);

    doc.moveDown(1);
    doc.font("Regular").fontSize(9).fillColor("#888");
    doc.text("Malin POS — ຂໍຂອບໃຈ", { align: "center" });
  });
}

// ============================================
// Shift Summary PDF
// ============================================
export async function generateShiftReportPdf(floatData) {
  return buildBuffer((doc) => {
    doc.font("Bold").fontSize(16)
      .text(`ລາຍງານ Shift #${floatData.float_id}`, { align: "center" });
    doc.font("Regular").fontSize(10).moveDown(0.5);
    doc
      .text(`ພະນັກງານ: ${floatData.employee?.first_name || ""} ${floatData.employee?.last_name || ""}`, { align: "center" })
      .text(`ເປີດ: ${new Date(floatData.opened_at).toLocaleString("lo-LA")}`, { align: "center" });
    if (floatData.closed_at)
      doc.text(`ປິດ: ${new Date(floatData.closed_at).toLocaleString("lo-LA")}`, { align: "center" });
    doc.moveDown(0.5);
    line(doc);
    doc.moveDown(0.2);

    const s = floatData.summary || {};

    // ── ຍອດຂາຍ ────────────────────────────────
    row(doc, "ຍອດຂາຍລວມ",  `${Number(s.total_sales    || 0).toLocaleString()} ກີບ`);
    row(doc, "  💵 ຂາຍສົດ", `${Number(s.cash_sales     || 0).toLocaleString()} ກີບ`);
    row(doc, "  💳 ຂາຍໂອນ", `${Number(s.transfer_sales || 0).toLocaleString()} ກີບ`);
    row(doc, "ໃບຂາຍ",       `${s.total_bills || 0} ລາຍການ`);

    // ── ກ່ອງເງິນສົດ ────────────────────────────
    line(doc);
    row(doc, "ກຸ້ມເປີດ Shift",   `${Number(floatData.open_amount || 0).toLocaleString()} ກີບ`);
    row(doc, "+ ສົດຮັບສຸດທິ",   `+${Number(s.net_cash_in        || 0).toLocaleString()} ກີບ`);
    row(doc, "- ເງິນທອນ",        `-${Number(s.total_change_given || 0).toLocaleString()} ກີບ`);
    line(doc);

    const expectedCash = s.expected_cash || floatData.expected_amount || 0;
    doc.font("Bold");
    row(doc, "ຄາດວ່າໃນກ່ອງ", `${Number(expectedCash).toLocaleString()} ກີບ`);
    doc.font("Regular");

    // ── ປິດ Shift ──────────────────────────────
    if (floatData.close_amount != null) {
      line(doc);
      row(doc, "ນັບໄດ້", `${Number(floatData.close_amount).toLocaleString()} ກີບ`);
      const diff = Number(floatData.difference || s.difference || 0);
      doc.fillColor(diff < 0 ? "red" : diff > 0 ? "#16a34a" : "black");
      row(doc, "ຕ່າງ", `${diff >= 0 ? "+" : ""}${diff.toLocaleString()} ກີບ  ${diff < 0 ? "(ຂາດ)" : diff > 0 ? "(ເກີນ)" : "(ຖືກຕ້ອງ)"}`, true);
      doc.fillColor("black");
    }

    if (floatData.note) {
      doc.moveDown(0.5);
      doc.font("Regular").fontSize(9).text(`ໝາຍເຫດ: ${floatData.note}`);
    }

    doc.moveDown(1);
    doc.font("Regular").fontSize(9).fillColor("#888")
      .text("Malin POS", { align: "center" });
  });
}

// ============================================
// Refund Receipt PDF
// ============================================
export async function generateRefundReceiptPdf(refund) {
  return buildBuffer((doc) => {
    doc.font("Bold").fontSize(16).fillColor("#DC2626").text("🔄 ໃບຄືນເງິນ", { align: "center" });
    doc.font("Regular").fontSize(10).fillColor("#000").moveDown(0.5);
    doc.text(`ເລກຄືນເງິນ: ${refund.refund_number}`, { align: "center" });
    doc.text(`ບິນຕົ້ນສະບັບ: ${refund.sale_bill_number}`, { align: "center" });
    doc.text(`ວັນທີ: ${new Date(refund.created_at).toLocaleString("lo-LA")}`, { align: "center" });
    doc.moveDown(0.5);
    line(doc);

    // Customer info (if available)
    if (refund.sale?.customer) {
      doc.font("Regular").fontSize(10);
      doc.text(`ລູກຄ້າ: ${refund.sale.customer.first_name} ${refund.sale.customer.last_name || ""}`);
      if (refund.sale.customer.phone_number) {
        doc.text(`ໂທ: ${refund.sale.customer.phone_number}`);
      }
      doc.moveDown(0.3);
      line(doc);
    }

    // Refund info
    doc.font("Regular").fontSize(10);
    row(doc, "ສາເຫດ:", getReasonLabel(refund.reason));
    if (refund.reason_note) {
      row(doc, "ໝາຍເຫດ:", refund.reason_note);
    }
    row(doc, "ວິທີຄືນ:", getRefundMethodLabel(refund.refund_method));
    if (refund.refund_reference) {
      row(doc, "ເລກອ້າງອີງ:", refund.refund_reference);
    }

    doc.moveDown(0.3);
    line(doc);

    // Items header
    const hy = doc.y;
    doc.font("Bold").fontSize(10);
    doc.text("ລາຍການຄືນ", 40, hy, { width: 180 });
    doc.text("ຈຳນວນ", 220, hy, { width: 80, align: "right" });
    doc.text("ລາຄາ/ໜ່ວຍ", 300, hy, { width: 100, align: "right" });
    doc.text("ລວມ", 400, hy, { width: 155, align: "right" });
    doc.moveDown(0.5);
    line(doc);

    // Refund items
    doc.font("Regular").fontSize(9);
    for (const detail of refund.details || []) {
      const y = doc.y;
      const productName = detail.product?.item_name || `Item ${detail.item_product_id}`;

      doc.text(productName, 40, y, { width: 175 });
      doc.text(String(detail.quantity_refunded), 220, y, { width: 75, align: "right" });
      doc.text(Number(detail.unit_price).toLocaleString(), 300, y, { width: 95, align: "right" });
      doc.text(`-${Number(detail.refund_amount).toLocaleString()}`, 400, y, { width: 155, align: "right" });
      doc.moveDown(0.5);
    }

    doc.moveDown(0.3);
    line(doc);

    // Points deduction (if any)
    if (refund.points_deducted > 0) {
      row(doc, "ຫັກ Points:", `${refund.points_deducted} pts`, true);
    }

    // Total refund
    doc.font("Bold").fontSize(12);
    row(doc, "ລວມຄືນເງິນ:", `-${Number(refund.total_refund).toLocaleString()} ກີບ`, true);

    doc.moveDown(0.5);
    line(doc);

    // Footer info
    doc.font("Regular").fontSize(9).fillColor("#666");
    if (refund.creator) {
      doc.text(`ຜູ້ດຳເນີນການ: ${refund.creator.first_name} ${refund.creator.last_name || ""}`);
    }
    doc.text(`ສະຖານະ: ${getStatusLabel(refund.status)}`);

    if (refund.refund_type === "partial") {
      doc.text("⚠️ ການຄືນເງິນບາງສ່ວນ");
    }

    doc.moveDown(1);
    doc.font("Regular").fontSize(9).fillColor("#888")
      .text("ຂອບໃຈທີ່ໃຊ້ບໍລິການ", { align: "center" })
      .text("Malin Store", { align: "center" });
  });
}

// ============================================
// Helper functions for refund receipt
// ============================================
function getReasonLabel(reason) {
  const labels = {
    "defective": "🔴 ສິນຄ້າເສຍຫາຍ",
    "wrong_item": "🟡 ສິນຄ້າຜິດ",
    "customer_request": "🟢 ລູກຄ້າຂໍຄືນ",
    "other": "⚪ ອື່ນໆ",
  };
  return labels[reason] || reason;
}

function getRefundMethodLabel(method) {
  const labels = {
    "cash": "💵 ເງິນສົດ",
    "transfer": "💳 ໂອນເງິນ",
    "store_credit": "🎫 ເຄຣດິດຮ້ານ",
  };
  return labels[method] || method;
}

function getStatusLabel(status) {
  const labels = {
    "pending": "⏳ ລໍຖ້າອະນຸມັດ",
    "approved": "✅ ອະນຸມັດແລ້ວ",
    "completed": "✅ ສຳເລັດ",
    "cancelled": "❌ ຍົກເລີກ",
  };
  return labels[status] || status;
}
