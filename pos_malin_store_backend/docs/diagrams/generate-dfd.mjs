/**
 * DFD Generator → dfd-diagram.drawio (Yourdon notation)
 * Run: node docs/diagrams/generate-dfd.mjs
 */
import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
const __dirname = dirname(fileURLToPath(import.meta.url));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\n/g, "&#xa;");

const S = {
  entity: "rounded=0;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=12;",
  process: "ellipse;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=12;",
  store: "shape=partialRectangle;whiteSpace=wrap;html=1;top=0;bottom=0;left=1;right=0;fillColor=#ffffff;strokeColor=#000000;align=center;verticalAlign=middle;fontSize=12;",
  flow: "endArrow=classic;html=1;fontSize=11;rounded=0;",
};

// node: {id, type, label, x, y, w, h}
// flow: [srcId, tgtId, label]  (optional exit/entry handled automatically by router)
const pages = [
  {
    name: "DFD Level 0 — Context Diagram",
    id: "dfd-l0",
    nodes: [
      { id: "e_emp", type: "entity", label: "ພະນັກງານ POS / Cashier", x: 60, y: 80, w: 150, h: 60 },
      { id: "e_admin", type: "entity", label: "ຜູ້ດູແລລະບົບ (Admin)", x: 60, y: 360, w: 150, h: 60 },
      { id: "e_cust", type: "entity", label: "ລູກຄ້າ (Customer)", x: 60, y: 640, w: 150, h: 60 },
      { id: "e_supp", type: "entity", label: "ຜູ້ສະໜອງ (Supplier)", x: 1080, y: 80, w: 150, h: 60 },
      { id: "e_tg", type: "entity", label: "Telegram Bot", x: 1080, y: 360, w: 150, h: 60 },
      { id: "p0", type: "process", label: "0\nລະບົບ POS Malin Store", x: 540, y: 320, w: 220, h: 140 },
    ],
    flows: [
      ["e_emp", "p0", "ຂາຍ / ນັບເງິນ"],
      ["p0", "e_emp", "ໃບບິນ / ລາຍງານ"],
      ["e_admin", "p0", "ຈັດການຂໍ້ມູນ / ສິດ"],
      ["p0", "e_admin", "ລາຍງານ Dashboard"],
      ["e_cust", "p0", "ສັ່ງສິນຄ້າ / ສະສົມຄະແນນ"],
      ["p0", "e_cust", "ໃບຮັບ / ຄະແນນ"],
      ["e_supp", "p0", "ສິນຄ້າ + ໃບເກັບເງິນ"],
      ["p0", "e_supp", "ໃບສັ່ງຊື້ (PO)"],
      ["p0", "e_tg", "ການແຈ້ງເຕືອນ"],
    ],
  },
  {
    name: "DFD Level 1 — Main Processes",
    id: "dfd-l1",
    nodes: [
      { id: "e_emp", type: "entity", label: "ພະນັກງານ", x: 40, y: 60, w: 120, h: 50 },
      { id: "e_admin", type: "entity", label: "Admin", x: 40, y: 420, w: 120, h: 50 },
      { id: "e_supp", type: "entity", label: "Supplier", x: 1240, y: 60, w: 120, h: 50 },
      { id: "p1", type: "process", label: "1.0\nຂາຍສິນຄ້າ\n(Sales)", x: 320, y: 40, w: 130, h: 90 },
      { id: "p2", type: "process", label: "2.0\nຈັດການສິນຄ້າ\n(Product)", x: 320, y: 220, w: 130, h: 90 },
      { id: "p3", type: "process", label: "3.0\nຈັດການສາງ\n(Warehouse)", x: 320, y: 400, w: 130, h: 90 },
      { id: "p4", type: "process", label: "4.0\nສັ່ງຊື້\n(Purchase)", x: 700, y: 40, w: 130, h: 90 },
      { id: "p5", type: "process", label: "5.0\nຂໍເບີກສິນຄ້າ\n(Request)", x: 700, y: 220, w: 130, h: 90 },
      { id: "p6", type: "process", label: "6.0\nຈັດການເງິນສົດ\n(Cash Float)", x: 700, y: 400, w: 130, h: 90 },
      { id: "p7", type: "process", label: "7.0\nຄືນເງິນ\n(Refund)", x: 700, y: 580, w: 130, h: 90 },
      { id: "d_sale", type: "store", label: "D1 | tb_sale_item", x: 320, y: 600, w: 170, h: 36 },
      { id: "d_prod", type: "store", label: "D2 | tb_item_product", x: 1050, y: 220, w: 170, h: 36 },
      { id: "d_stock", type: "store", label: "D3 | tb_warehouse_stock", x: 1050, y: 400, w: 180, h: 36 },
      { id: "d_po", type: "store", label: "D4 | tb_purchase", x: 1050, y: 40, w: 170, h: 36 },
      { id: "d_cash", type: "store", label: "D5 | tb_cash_float", x: 1050, y: 580, w: 170, h: 36 },
    ],
    flows: [
      ["e_emp", "p1", "ລາຍການຂາຍ"],
      ["p1", "d_sale", "ບັນທຶກ"],
      ["p1", "d_stock", "ຫັກ stock"],
      ["e_admin", "p2", "ເພີ່ມ/ແກ້ໄຂ"],
      ["p2", "d_prod", "CRUD"],
      ["p3", "d_stock", "ປັບ stock"],
      ["e_supp", "p4", "ສິນຄ້າ"],
      ["p4", "d_po", "ບັນທຶກ PO"],
      ["p4", "p3", "ຮັບເຂົ້າ"],
      ["p5", "d_stock", "ໂອນ"],
      ["p1", "p6", "ເງິນສົດເຂົ້າ"],
      ["p6", "d_cash", "ບັນທຶກ"],
      ["p7", "p6", "ຄືນເງິນ"],
      ["p7", "d_sale", "ອັບເດດ"],
    ],
  },
  {
    name: "DFD Level 2 — Sale Flow",
    id: "dfd-sale",
    nodes: [
      { id: "e_emp", type: "entity", label: "ພະນັກງານ Cashier", x: 40, y: 60, w: 140, h: 60 },
      { id: "e_cust", type: "entity", label: "ລູກຄ້າ", x: 40, y: 520, w: 140, h: 60 },
      { id: "p11", type: "process", label: "1.1\nສະແກນ/ເລືອກສິນຄ້າ", x: 320, y: 60, w: 140, h: 80 },
      { id: "p12", type: "process", label: "1.2\nຄິດໄລ່ລາຄາ+VAT+ສ່ວນຫຼຸດ", x: 600, y: 60, w: 150, h: 90 },
      { id: "p13", type: "process", label: "1.3\nຮັບຊຳລະເງິນ", x: 880, y: 60, w: 140, h: 80 },
      { id: "p14", type: "process", label: "1.4\nຫັກສະຕັອກ + ສະສົມຄະແນນ", x: 600, y: 300, w: 150, h: 90 },
      { id: "p15", type: "process", label: "1.5\nພິມໃບບິນ", x: 880, y: 300, w: 140, h: 80 },
      { id: "d_prod", type: "store", label: "D2 | tb_item_product", x: 300, y: 300, w: 170, h: 36 },
      { id: "d_price", type: "store", label: "D6 | tb_products_sale_price", x: 560, y: 480, w: 200, h: 36 },
      { id: "d_sale", type: "store", label: "D1 | tb_sale_item + detail", x: 860, y: 480, w: 200, h: 36 },
      { id: "d_stock", type: "store", label: "D3 | tb_warehouse_stock", x: 300, y: 480, w: 190, h: 36 },
      { id: "d_pts", type: "store", label: "D7 | tb_points_transaction", x: 560, y: 620, w: 200, h: 36 },
    ],
    flows: [
      ["e_emp", "p11", "ເລືອກ"],
      ["p11", "d_prod", "ດຶງຂໍ້ມູນ"],
      ["p11", "p12", "ລາຍການ"],
      ["p12", "d_price", "ດຶງລາຄາ"],
      ["p12", "p13", "ຍອດລວມ"],
      ["p13", "p14", "ສຳເລັດ"],
      ["p14", "d_sale", "ບັນທຶກ"],
      ["p14", "d_stock", "ຫັກ"],
      ["p14", "d_pts", "ສະສົມຄະແນນ"],
      ["p14", "p15", "ຂໍ້ມູນບິນ"],
      ["p15", "e_cust", "ໃບບິນ"],
    ],
  },
  {
    name: "DFD Level 2 — Purchase Order Flow",
    id: "dfd-po",
    nodes: [
      { id: "e_admin", type: "entity", label: "Admin/ຈັດຊື້", x: 40, y: 60, w: 130, h: 60 },
      { id: "e_supp", type: "entity", label: "Supplier", x: 40, y: 460, w: 130, h: 60 },
      { id: "p41", type: "process", label: "4.1\nສ້າງ PO (draft)", x: 300, y: 60, w: 140, h: 80 },
      { id: "p42", type: "process", label: "4.2\nອະນຸມັດ PO", x: 560, y: 60, w: 140, h: 80 },
      { id: "p43", type: "process", label: "4.3\nຮັບສິນຄ້າ (GRN)", x: 820, y: 60, w: 140, h: 80 },
      { id: "p44", type: "process", label: "4.4\nຊຳລະເງິນ Supplier", x: 560, y: 300, w: 150, h: 80 },
      { id: "d_po", type: "store", label: "D4 | tb_purchase", x: 280, y: 300, w: 180, h: 36 },
      { id: "d_grn", type: "store", label: "D8 | tb_purchase_receipt", x: 800, y: 300, w: 190, h: 36 },
      { id: "d_stock", type: "store", label: "D3 | tb_warehouse_stock", x: 800, y: 460, w: 190, h: 36 },
      { id: "d_log", type: "store", label: "D9 | tb_purchase_status_log", x: 540, y: 460, w: 210, h: 36 },
      { id: "d_pay", type: "store", label: "D10 | tb_purchase_payment", x: 280, y: 460, w: 200, h: 36 },
    ],
    flows: [
      ["e_admin", "p41", "ລາຍການ"],
      ["p41", "d_po", "ບັນທຶກ"],
      ["p41", "p42", "ສົ່ງອະນຸມັດ"],
      ["p42", "d_log", "log"],
      ["p42", "e_supp", "ສົ່ງ PO"],
      ["e_supp", "p43", "ສິນຄ້າ"],
      ["p43", "d_grn", "ບັນທຶກ GRN"],
      ["p43", "d_stock", "ເພີ່ມ stock"],
      ["p44", "d_pay", "ບັນທຶກ"],
      ["p44", "d_po", "ອັບເດດ balance"],
    ],
  },
  {
    name: "DFD Level 2 — Stock Request Flow",
    id: "dfd-req",
    nodes: [
      { id: "e_branch", type: "entity", label: "ສາງສາຂາ (ຜູ້ຮ້ອງ)", x: 40, y: 60, w: 140, h: 60 },
      { id: "e_wh", type: "entity", label: "ສາງໃຫຍ່ (ຜູ້ຈ່າຍ)", x: 40, y: 460, w: 140, h: 60 },
      { id: "p51", type: "process", label: "5.1\nສ້າງຄຳຂໍເບີກ", x: 300, y: 60, w: 140, h: 80 },
      { id: "p52", type: "process", label: "5.2\nອະນຸມັດ", x: 560, y: 60, w: 140, h: 80 },
      { id: "p53", type: "process", label: "5.3\nຈັດ/Pick ສິນຄ້າ", x: 820, y: 60, w: 140, h: 80 },
      { id: "p54", type: "process", label: "5.4\nຮັບສິນຄ້າ + ໂອນ stock", x: 560, y: 300, w: 160, h: 90 },
      { id: "d_req", type: "store", label: "D11 | tb_request", x: 280, y: 300, w: 180, h: 36 },
      { id: "d_reqd", type: "store", label: "D12 | tb_request_detail", x: 820, y: 300, w: 190, h: 36 },
      { id: "d_stock", type: "store", label: "D3 | tb_warehouse_stock", x: 540, y: 480, w: 190, h: 36 },
      { id: "d_mov", type: "store", label: "D13 | tb_stock_movement", x: 280, y: 480, w: 190, h: 36 },
    ],
    flows: [
      ["e_branch", "p51", "ລາຍການຂໍ"],
      ["p51", "d_req", "ບັນທຶກ"],
      ["p51", "d_reqd", "detail"],
      ["p51", "p52", "ສົ່ງອະນຸມັດ"],
      ["p52", "p53", "ອະນຸມັດ"],
      ["e_wh", "p53", "ຈ່າຍສິນຄ້າ"],
      ["p53", "p54", "ສິນຄ້າ"],
      ["p54", "d_stock", "ໂອນ"],
      ["p54", "d_mov", "log ການເຄື່ອນໄຫວ"],
      ["p54", "e_branch", "ຮັບເຂົ້າ"],
    ],
  },
  {
    name: "DFD Level 2 — Refund Flow",
    id: "dfd-refund",
    nodes: [
      { id: "e_cust", type: "entity", label: "ລູກຄ້າ", x: 40, y: 60, w: 130, h: 60 },
      { id: "e_emp", type: "entity", label: "ພະນັກງານ", x: 40, y: 300, w: 130, h: 60 },
      { id: "e_mgr", type: "entity", label: "ຜູ້ຈັດການ (ອະນຸມັດ)", x: 40, y: 520, w: 130, h: 60 },
      { id: "p71", type: "process", label: "7.1\nຮ້ອງຂໍຄືນເງິນ", x: 320, y: 60, w: 140, h: 80 },
      { id: "p72", type: "process", label: "7.2\nກວດ + ອະນຸມັດ", x: 600, y: 60, w: 140, h: 80 },
      { id: "p73", type: "process", label: "7.3\nຄືນເງິນ + ຄືນ stock", x: 600, y: 300, w: 150, h: 90 },
      { id: "d_sale", type: "store", label: "D1 | tb_sale_item", x: 320, y: 300, w: 170, h: 36 },
      { id: "d_ref", type: "store", label: "D14 | tb_refund + detail", x: 840, y: 60, w: 200, h: 36 },
      { id: "d_stock", type: "store", label: "D3 | tb_warehouse_stock", x: 840, y: 300, w: 190, h: 36 },
      { id: "d_cash", type: "store", label: "D5 | tb_cash_float", x: 840, y: 460, w: 170, h: 36 },
    ],
    flows: [
      ["e_cust", "p71", "ຂໍຄືນ"],
      ["e_emp", "p71", "ສ້າງລາຍການ"],
      ["p71", "d_sale", "ດຶງບິນເດີມ"],
      ["p71", "p72", "ສົ່ງອະນຸມັດ"],
      ["e_mgr", "p72", "ອະນຸມັດ"],
      ["p72", "p73", "ດຳເນີນການ"],
      ["p73", "d_ref", "ບັນທຶກ"],
      ["p73", "d_stock", "ຄືນ stock"],
      ["p73", "d_cash", "ຫັກເງິນສົດ"],
      ["p73", "e_cust", "ຄືນເງິນ"],
    ],
  },
  {
    name: "DFD Level 2 — Cash Float Flow",
    id: "dfd-cash",
    nodes: [
      { id: "e_emp", type: "entity", label: "ພະນັກງານ", x: 40, y: 60, w: 130, h: 60 },
      { id: "e_mgr", type: "entity", label: "ຜູ້ຈັດການ", x: 40, y: 460, w: 130, h: 60 },
      { id: "p61", type: "process", label: "6.1\nເປີດກະ (Open)\nນັບເງິນ", x: 300, y: 60, w: 140, h: 90 },
      { id: "p62", type: "process", label: "6.2\nທຸລະກຳລະຫວ່າງກະ", x: 560, y: 60, w: 150, h: 90 },
      { id: "p63", type: "process", label: "6.3\nຂໍ Topup / Cash Drop", x: 560, y: 280, w: 150, h: 90 },
      { id: "p64", type: "process", label: "6.4\nປິດກະ (Close)\nກວດສ່ວນຕ່າງ", x: 860, y: 60, w: 150, h: 90 },
      { id: "d_float", type: "store", label: "D5 | tb_cash_float", x: 300, y: 300, w: 170, h: 36 },
      { id: "d_count", type: "store", label: "D15 | tb_cash_count", x: 860, y: 280, w: 180, h: 36 },
      { id: "d_txn", type: "store", label: "D16 | tb_cash_transaction", x: 560, y: 460, w: 190, h: 36 },
      { id: "d_alert", type: "store", label: "D17 | tb_cash_alert_log", x: 300, y: 460, w: 190, h: 36 },
    ],
    flows: [
      ["e_emp", "p61", "ນັບເງິນເປີດ"],
      ["p61", "d_float", "ສ້າງ float"],
      ["p61", "d_count", "ບັນທຶກນັບ"],
      ["p62", "d_txn", "ບັນທຶກ"],
      ["p63", "e_mgr", "ຂໍອະນຸມັດ"],
      ["e_mgr", "p63", "ອະນຸມັດ"],
      ["p63", "d_txn", "log"],
      ["p64", "d_float", "ປິດ + ສ່ວນຕ່າງ"],
      ["p64", "d_count", "ນັບປິດ"],
      ["p64", "d_alert", "ແຈ້ງເຕືອນ"],
    ],
  },
  {
    name: "DFD Level 2 — Stock Take Flow",
    id: "dfd-stocktake",
    nodes: [
      { id: "e_staff", type: "entity", label: "ພະນັກງານນັບ", x: 40, y: 60, w: 130, h: 60 },
      { id: "e_mgr", type: "entity", label: "ຜູ້ຈັດການ", x: 40, y: 460, w: 130, h: 60 },
      { id: "p81", type: "process", label: "8.1\nສ້າງຮອບນັບ\n(Stock Take)", x: 300, y: 60, w: 140, h: 90 },
      { id: "p82", type: "process", label: "8.2\nນັບຕົວຈິງ", x: 560, y: 60, w: 140, h: 80 },
      { id: "p83", type: "process", label: "8.3\nປຽບທຽບ + ຫາສ່ວນຕ່າງ", x: 820, y: 60, w: 150, h: 90 },
      { id: "p84", type: "process", label: "8.4\nປັບປຸງ stock (Adjust)", x: 560, y: 300, w: 160, h: 90 },
      { id: "d_st", type: "store", label: "D18 | tb_stock_take", x: 280, y: 300, w: 170, h: 36 },
      { id: "d_std", type: "store", label: "D19 | tb_stock_take_detail", x: 820, y: 300, w: 200, h: 36 },
      { id: "d_stock", type: "store", label: "D3 | tb_warehouse_stock", x: 540, y: 480, w: 190, h: 36 },
      { id: "d_mov", type: "store", label: "D13 | tb_stock_movement", x: 280, y: 480, w: 190, h: 36 },
    ],
    flows: [
      ["e_staff", "p81", "ເລີ່ມ"],
      ["p81", "d_st", "ບັນທຶກ"],
      ["p81", "p82", "ລາຍການນັບ"],
      ["p82", "d_std", "ບັນທຶກຈຳນວນ"],
      ["p82", "p83", "ຂໍ້ມູນນັບ"],
      ["p83", "d_stock", "ດຶງ system qty"],
      ["p83", "p84", "ສ່ວນຕ່າງ"],
      ["e_mgr", "p84", "ອະນຸມັດ"],
      ["p84", "d_stock", "ປັບປຸງ"],
      ["p84", "d_mov", "log adjust"],
    ],
  },
];

function buildNode(n) {
  return `        <mxCell id="${n.id}" value="${esc(n.label)}" style="${S[n.type]}" vertex="1" parent="1">\n` +
    `          <mxGeometry x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" as="geometry" />\n        </mxCell>\n`;
}
function buildFlow(pid, i, [s, t, label]) {
  return `        <mxCell id="${pid}-f${i}" value="${esc(label)}" style="${S.flow}" edge="1" parent="1" source="${s}" target="${t}">\n` +
    `          <mxGeometry relative="1" as="geometry" />\n        </mxCell>\n`;
}
function buildPage(p) {
  let xml = `  <diagram name="${esc(p.name)}" id="${p.id}">\n`;
  xml += `    <mxGraphModel dx="1422" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1400" pageHeight="800" math="0" shadow="0">\n`;
  xml += `      <root>\n        <mxCell id="0" />\n        <mxCell id="1" parent="0" />\n`;
  p.nodes.forEach((n) => (xml += buildNode(n)));
  p.flows.forEach((f, i) => (xml += buildFlow(p.id, i, f)));
  xml += `      </root>\n    </mxGraphModel>\n  </diagram>\n`;
  return xml;
}

let out = `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile host="app.diagrams.net" modified="2026-06-03" agent="malin-pos-generator" version="24.0.0" type="device">\n`;
pages.forEach((p) => (out += buildPage(p)));
out += `</mxfile>\n`;
writeFileSync(join(__dirname, "dfd-diagram.drawio"), out, "utf8");
console.log("✅ dfd-diagram.drawio created — " + pages.length + " pages");
