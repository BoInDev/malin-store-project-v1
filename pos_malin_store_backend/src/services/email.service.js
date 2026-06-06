import nodemailer from "nodemailer";

// ============================================
// Transporter — Gmail SMTP
// ============================================
const createTransporter = () =>
  nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // Gmail App Password (ບໍ່ແມ່ນ password ທຳມະດາ)
    },
  });

// ============================================
// Generic send helper
// ============================================
async function sendMail({ to, subject, html }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("⚠️  Email ຍັງບໍ່ໄດ້ config (EMAIL_USER / EMAIL_PASS)");
    return;
  }
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Malin POS" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("❌ Email send error:", err.message);
  }
}

// ============================================
// Templates
// ============================================

/** ສົ່ງ OTP / ຢືນຢັນ email */
export async function sendOtpEmail(to, otp) {
  await sendMail({
    to,
    subject: "ລະຫັດຢືນຢັນ — Malin POS",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px;">
        <h2 style="color:#1e293b">ລະຫັດ OTP ຂອງທ່ານ</h2>
        <p style="font-size:14px;color:#475569">ໃຊ້ລະຫັດນີ້ເພື່ອຢືນຢັນ — ໝົດອາຍຸໃນ 5 ນາທີ</p>
        <div style="font-size:36px;font-weight:bold;letter-spacing:8px;text-align:center;
          color:#6d28d9;padding:16px;background:#f5f3ff;border-radius:6px;margin:16px 0;">
          ${otp}
        </div>
        <p style="font-size:12px;color:#94a3b8">ຖ້າທ່ານບໍ່ໄດ້ຮ້ອງຂໍ, ໃຫ້ລືງເລີກໄດ້ເລີຍ.</p>
      </div>
    `,
  });
}

/** ແຈ້ງລູກຄ້າ: ຄຳສັ່ງຊື້ຢືນຢັນ */
export async function sendOrderConfirmedEmail(to, order) {
  await sendMail({
    to,
    subject: `ຄຳສັ່ງຊື້ ${order.sale_bill_number} ຖືກຢືນຢັນແລ້ວ`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;">
        <h2 style="color:#1e293b">ຄຳສັ່ງຊື້ຂອງທ່ານຖືກຢືນຢັນແລ້ວ ✅</h2>
        <p>ເລກ: <strong>${order.sale_bill_number}</strong></p>
        <p>ຍອດທັງໝົດ: <strong>${Number(order.grand_total_price).toLocaleString()} ກີບ</strong></p>
        <p style="color:#475569">ທາງຮ້ານກຳລັງກຽມຈັດສົ່ງ — ທ່ານຈະໄດ້ຮັບແຈ້ງເຕືອນຄັ້ງຕໍ່ໄປ.</p>
      </div>
    `,
  });
}

/** ແຈ້ງລູກຄ້າ: ກຳລັງຈັດສົ່ງ */
export async function sendOrderShippingEmail(to, order) {
  await sendMail({
    to,
    subject: `ຄຳສັ່ງຊື້ ${order.sale_bill_number} ກຳລັງຈັດສົ່ງ`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;">
        <h2 style="color:#1e293b">ສິນຄ້າຂອງທ່ານກຳລັງຖືກຈັດສົ່ງ 🚚</h2>
        <p>ເລກ: <strong>${order.sale_bill_number}</strong></p>
        <p style="color:#475569">ກະລຸນາກຽມຮັບສິນຄ້າ.</p>
      </div>
    `,
  });
}

/** ແຈ້ງລູກຄ້າ: ສົ່ງສຳເລັດ */
export async function sendOrderDeliveredEmail(to, order) {
  await sendMail({
    to,
    subject: `ຄຳສັ່ງຊື້ ${order.sale_bill_number} ສຳເລັດແລ້ວ`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;">
        <h2 style="color:#1e293b">ຂອບໃຈທີ່ໃຊ້ບໍລິການ Malin POS 🎉</h2>
        <p>ຄຳສັ່ງຊື້ <strong>${order.sale_bill_number}</strong> ສຳເລັດແລ້ວ.</p>
        <p>ທ່ານໄດ້ຮັບ <strong>${Math.floor(Number(order.grand_total_price) / 10000)} ຄະແນນ</strong> ສະສົມ.</p>
      </div>
    `,
  });
}

/** ແຈ້ງລູກຄ້າ: ຍົກເລີກ */
export async function sendOrderCancelledEmail(to, order, reason) {
  await sendMail({
    to,
    subject: `ຄຳສັ່ງຊື້ ${order.sale_bill_number} ຖືກຍົກເລີກ`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;">
        <h2 style="color:#dc2626">ຄຳສັ່ງຊື້ຖືກຍົກເລີກ ❌</h2>
        <p>ເລກ: <strong>${order.sale_bill_number}</strong></p>
        ${reason ? `<p>ເຫດຜົນ: ${reason}</p>` : ""}
        <p style="color:#475569">ກະລຸນາຕິດຕໍ່ເຮົາຖ້າມີຄຳຖາມ.</p>
      </div>
    `,
  });
}

/** ລາຍງານ shift ໃຫ້ Manager */
export async function sendShiftReportEmail(to, floatData) {
  await sendMail({
    to,
    subject: `ລາຍງານ Shift #${floatData.float_id} — ${new Date().toLocaleDateString("lo-LA")}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;">
        <h2 style="color:#1e293b">ລາຍງານ Shift #${floatData.float_id}</h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb">ເງິນເປີດ</td>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${Number(floatData.open_amount).toLocaleString()} ກີບ</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb">ຍອດຂາຍ</td>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${Number(floatData.summary?.total_sales || 0).toLocaleString()} ກີບ</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb">ເງິນທີ່ນັບໄດ້</td>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${Number(floatData.close_amount || 0).toLocaleString()} ກີບ</td></tr>
          <tr><td style="padding:8px;font-weight:bold">ຕ່າງ</td>
              <td style="padding:8px;text-align:right;font-weight:bold;color:${Number(floatData.difference) < 0 ? "#dc2626" : "#16a34a"}">${Number(floatData.difference || 0).toLocaleString()} ກີບ</td></tr>
        </table>
      </div>
    `,
  });
}
