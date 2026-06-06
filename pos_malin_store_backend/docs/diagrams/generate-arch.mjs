/**
 * System Architecture Generator → system-architecture.drawio
 * Run: node docs/diagrams/generate-arch.mjs
 */
import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
const __dirname = dirname(fileURLToPath(import.meta.url));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\n/g, "&#xa;");

const ST = {
  client: "rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=12;",
  api: "rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=12;",
  data: "shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;size=14;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=12;",
  ext: "rounded=1;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;fontSize=12;",
  module: "rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;fontSize=11;",
  layer: "rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=13;fontStyle=1;",
  label: "text;html=1;align=center;fontStyle=1;fontSize=14;",
  flow: "endArrow=classic;html=1;fontSize=11;",
  biflow: "endArrow=classic;startArrow=classic;html=1;fontSize=11;",
};

const pages = [
  {
    name: "1. High-level Architecture",
    id: "arch-high",
    nodes: [
      { id: "t1", type: "label", label: "Malin POS — System Architecture", x: 480, y: 20, w: 400, h: 30 },
      { id: "fe_cust", type: "client", label: "Customer Frontend\n(Next.js)", x: 80, y: 100, w: 160, h: 70 },
      { id: "fe_admin", type: "client", label: "Admin Frontend\n(Next.js)", x: 80, y: 220, w: 160, h: 70 },
      { id: "pos", type: "client", label: "POS Terminal /\nMobile", x: 80, y: 340, w: 160, h: 70 },
      { id: "api", type: "api", label: "Backend API\n(Node.js + Express)\nREST + JWT Auth", x: 520, y: 200, w: 200, h: 110 },
      { id: "socket", type: "api", label: "Socket.IO\n(Realtime)", x: 520, y: 60, w: 200, h: 60 },
      { id: "db", type: "data", label: "MySQL Database\n(Sequelize ORM)\n70+ tables", x: 980, y: 200, w: 180, h: 110 },
      { id: "tg", type: "ext", label: "Telegram Bot\n(Notifications)", x: 980, y: 60, w: 180, h: 60 },
      { id: "files", type: "ext", label: "File Storage\n(public/uploads)", x: 980, y: 380, w: 180, h: 60 },
    ],
    flows: [
      ["fe_cust", "api", "HTTPS/REST", "biflow"],
      ["fe_admin", "api", "HTTPS/REST", "biflow"],
      ["pos", "api", "HTTPS/REST", "biflow"],
      ["pos", "socket", "WebSocket", "biflow"],
      ["fe_admin", "socket", "WebSocket", "biflow"],
      ["api", "db", "SQL", "biflow"],
      ["api", "tg", "ແຈ້ງເຕືອນ", "flow"],
      ["api", "files", "upload", "flow"],
      ["socket", "api", "", "flow"],
    ],
  },
  {
    name: "2. Module Architecture (13 subsystems)",
    id: "arch-modules",
    nodes: [
      { id: "t", type: "label", label: "13 Subsystems & Dependencies", x: 480, y: 20, w: 360, h: 30 },
      { id: "m_auth", type: "layer", label: "Auth & Permission", x: 560, y: 80, w: 200, h: 50 },
      { id: "m_loc", type: "module", label: "Location & Branch", x: 80, y: 200, w: 160, h: 50 },
      { id: "m_prod", type: "module", label: "Product Catalog", x: 280, y: 200, w: 160, h: 50 },
      { id: "m_wh", type: "module", label: "Warehouse & Stock", x: 480, y: 200, w: 160, h: 50 },
      { id: "m_supp", type: "module", label: "Supplier & Purchase", x: 680, y: 200, w: 160, h: 50 },
      { id: "m_req", type: "module", label: "Stock Request", x: 880, y: 200, w: 160, h: 50 },
      { id: "m_sale", type: "module", label: "Sales & Payment", x: 280, y: 320, w: 160, h: 50 },
      { id: "m_refund", type: "module", label: "Refund System", x: 480, y: 320, w: 160, h: 50 },
      { id: "m_cash", type: "module", label: "Cash Float", x: 680, y: 320, w: 160, h: 50 },
      { id: "m_mem", type: "module", label: "Membership & Points", x: 80, y: 320, w: 160, h: 50 },
      { id: "m_price", type: "module", label: "Pricing & Promotions", x: 280, y: 440, w: 160, h: 50 },
      { id: "m_inv", type: "module", label: "Inventory Mgmt", x: 480, y: 440, w: 160, h: 50 },
      { id: "m_set", type: "module", label: "Settings & Logs", x: 680, y: 440, w: 160, h: 50 },
    ],
    flows: [
      ["m_sale", "m_prod", "", "flow"],
      ["m_sale", "m_wh", "ຫັກ stock", "flow"],
      ["m_sale", "m_cash", "", "flow"],
      ["m_sale", "m_mem", "ຄະແນນ", "flow"],
      ["m_sale", "m_price", "ລາຄາ", "flow"],
      ["m_refund", "m_sale", "", "flow"],
      ["m_refund", "m_wh", "ຄືນ stock", "flow"],
      ["m_supp", "m_wh", "ຮັບເຂົ້າ", "flow"],
      ["m_req", "m_wh", "ໂອນ", "flow"],
      ["m_inv", "m_wh", "ນັບ/ປັບ", "flow"],
      ["m_prod", "m_loc", "", "flow"],
      ["m_wh", "m_loc", "", "flow"],
      ["m_auth", "m_set", "", "flow"],
    ],
  },
  {
    name: "3. Data Flow Architecture (Layers)",
    id: "arch-layers",
    nodes: [
      { id: "t", type: "label", label: "Request Lifecycle — Layered Architecture", x: 360, y: 20, w: 480, h: 30 },
      { id: "l1", type: "client", label: "Client Request\n(HTTP)", x: 80, y: 120, w: 160, h: 70 },
      { id: "l2", type: "api", label: "Route\n(routes/*.route.js)", x: 320, y: 120, w: 160, h: 70 },
      { id: "l3", type: "api", label: "Middleware\n(auth, permission,\nvalidate)", x: 560, y: 120, w: 160, h: 70 },
      { id: "l4", type: "api", label: "Controller\n(controllers/*)", x: 800, y: 120, w: 160, h: 70 },
      { id: "l5", type: "api", label: "Service / Repository\n(business logic)", x: 800, y: 280, w: 160, h: 70 },
      { id: "l6", type: "module", label: "Model\n(Sequelize\nmodels/*.model.js)", x: 560, y: 280, w: 160, h: 70 },
      { id: "l7", type: "data", label: "MySQL\nDatabase", x: 320, y: 280, w: 160, h: 80 },
      { id: "l8", type: "client", label: "JSON Response", x: 80, y: 280, w: 160, h: 70 },
    ],
    flows: [
      ["l1", "l2", "1. request", "flow"],
      ["l2", "l3", "2.", "flow"],
      ["l3", "l4", "3. authorized", "flow"],
      ["l4", "l5", "4. call", "flow"],
      ["l5", "l6", "5. query", "flow"],
      ["l6", "l7", "6. SQL", "flow"],
      ["l7", "l8", "7. result → JSON", "flow"],
      ["l8", "l1", "8. response", "flow"],
    ],
  },
];

function buildNode(n) {
  return `        <mxCell id="${n.id}" value="${esc(n.label)}" style="${ST[n.type]}" vertex="1" parent="1">\n` +
    `          <mxGeometry x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" as="geometry" />\n        </mxCell>\n`;
}
function buildFlow(pid, i, [s, t, label, kind]) {
  return `        <mxCell id="${pid}-f${i}" value="${esc(label)}" style="${ST[kind || "flow"]}" edge="1" parent="1" source="${s}" target="${t}">\n` +
    `          <mxGeometry relative="1" as="geometry" />\n        </mxCell>\n`;
}
function buildPage(p) {
  let xml = `  <diagram name="${esc(p.name)}" id="${p.id}">\n`;
  xml += `    <mxGraphModel dx="1422" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1300" pageHeight="700" math="0" shadow="0">\n`;
  xml += `      <root>\n        <mxCell id="0" />\n        <mxCell id="1" parent="0" />\n`;
  p.nodes.forEach((n) => (xml += buildNode(n)));
  p.flows.forEach((f, i) => (xml += buildFlow(p.id, i, f)));
  xml += `      </root>\n    </mxGraphModel>\n  </diagram>\n`;
  return xml;
}
let out = `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile host="app.diagrams.net" modified="2026-06-03" agent="malin-pos-generator" version="24.0.0" type="device">\n`;
pages.forEach((p) => (out += buildPage(p)));
out += `</mxfile>\n`;
writeFileSync(join(__dirname, "system-architecture.drawio"), out, "utf8");
console.log("✅ system-architecture.drawio created — " + pages.length + " pages");
