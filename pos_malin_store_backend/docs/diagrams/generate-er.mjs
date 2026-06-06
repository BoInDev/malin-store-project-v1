/**
 * ER Diagram Generator → er-diagram.drawio
 * ສ້າງ Draw.io XML ຈາກ schema ຂອງ Malin POS (13 subsystems)
 *
 * Run:  node docs/diagrams/generate-er.mjs
 */
import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ─── ໂຄງສ້າງຂໍ້ມູນ ───────────────────────────────────────────
// fields: [name, key]  key = "PK" | "FK" | "" (ທຳມະດາ)
// rels: [fromTable.fromField, toTable, "1:N" | "N:M" | "1:1"]

const COLORS = { fill: "#dae8fc", stroke: "#6c8ebf" };
const COL_W = 240;
const ROW_H = 26;
const KEY_W = 46;

const pages = [
  {
    name: "1. Auth & Permission",
    id: "er-auth",
    tables: {
      tb_roles: { x: 40, y: 40, fields: [["role_id", "PK"], ["role_name", ""], ["description", ""]] },
      tb_position: { x: 40, y: 200, fields: [["position_id", "PK"], ["position_name", ""]] },
      tb_depart: { x: 40, y: 320, fields: [["depart_id", "PK"], ["depart_name", ""]] },
      tb_employees: {
        x: 360, y: 40,
        fields: [["employee_id", "PK"], ["first_name", ""], ["last_name", ""], ["phone_number", ""],
          ["password", ""], ["role_id", "FK"], ["depart_id", "FK"], ["position_id", "FK"], ["warehouse_id", "FK"]],
      },
      tb_header_title: { x: 760, y: 40, fields: [["header_title_id", "PK"], ["header_name", ""]] },
      tb_sub_header: { x: 760, y: 180, fields: [["sub_header_id", "PK"], ["header_title_id", "FK"], ["sub_header_name", ""]] },
      tb_page_title: { x: 760, y: 340, fields: [["page_title_id", "PK"], ["sub_header_id", "FK"], ["page_name", ""]] },
      tb_permission_action: { x: 760, y: 520, fields: [["action_id", "PK"], ["action_name", ""]] },
      tb_role_use_page: {
        x: 360, y: 400,
        fields: [["id", "PK"], ["role_id", "FK"], ["header_title_id", "FK"], ["sub_header_id", "FK"],
          ["page_title_id", "FK"], ["action_id", "FK"]],
      },
      tb_user_permission_override: {
        x: 40, y: 460,
        fields: [["id", "PK"], ["employee_id", "FK"], ["page_title_id", "FK"], ["action_id", "FK"], ["is_allowed", ""]],
      },
    },
    rels: [
      ["tb_employees.role_id", "tb_roles", "1:N"],
      ["tb_employees.depart_id", "tb_depart", "1:N"],
      ["tb_employees.position_id", "tb_position", "1:N"],
      ["tb_sub_header.header_title_id", "tb_header_title", "1:N"],
      ["tb_page_title.sub_header_id", "tb_sub_header", "1:N"],
      ["tb_role_use_page.role_id", "tb_roles", "1:N"],
      ["tb_role_use_page.page_title_id", "tb_page_title", "1:N"],
      ["tb_role_use_page.action_id", "tb_permission_action", "1:N"],
      ["tb_user_permission_override.action_id", "tb_permission_action", "1:N"],
    ],
  },

  {
    name: "2. Location & Branch",
    id: "er-location",
    tables: {
      tb_province: { x: 40, y: 40, fields: [["province_id", "PK"], ["province_name", ""]] },
      tb_district: { x: 360, y: 40, fields: [["district_id", "PK"], ["province_id", "FK"], ["district_name", ""]] },
      tb_village: { x: 680, y: 40, fields: [["village_id", "PK"], ["district_id", "FK"], ["province_id", "FK"], ["village_name", ""]] },
      tb_branch: { x: 680, y: 240, fields: [["branch_id", "PK"], ["village_id", "FK"], ["branch_name", ""], ["address", ""], ["phone", ""]] },
    },
    rels: [
      ["tb_district.province_id", "tb_province", "1:N"],
      ["tb_village.district_id", "tb_district", "1:N"],
      ["tb_branch.village_id", "tb_village", "1:N"],
    ],
  },

  {
    name: "3. Product Catalog",
    id: "er-product",
    tables: {
      tb_item_product_category: { x: 40, y: 40, fields: [["item_product_category_id", "PK"], ["category_name", ""]] },
      tb_item_pack_type: { x: 40, y: 180, fields: [["item_pack_type_id", "PK"], ["pack_type_name", ""]] },
      tb_item_sale_type: { x: 40, y: 320, fields: [["item_sale_type_id", "PK"], ["sale_type_name", ""]] },
      tb_vat_type: { x: 40, y: 440, fields: [["vat_type_id", "PK"], ["vat_name", ""], ["vat_percent", ""]] },
      tb_active_status: { x: 40, y: 580, fields: [["status_id", "PK"], ["status_name", ""]] },
      tb_item_product: {
        x: 420, y: 40,
        fields: [["item_product_id", "PK"], ["item_name", ""], ["item_code", ""], ["barcode", ""],
          ["selling_price", ""], ["item_product_category_id", "FK"], ["item_pack_type_id", "FK"],
          ["base_item_pack_type_id", "FK"], ["item_sale_type_id", "FK"], ["status_id", "FK"], ["vat_type_id", "FK"]],
      },
      tb_products_sale_price: {
        x: 820, y: 40,
        fields: [["id", "PK"], ["product_id", "FK"], ["branch_id", "FK"], ["price", ""]],
      },
    },
    rels: [
      ["tb_item_product.item_product_category_id", "tb_item_product_category", "1:N"],
      ["tb_item_product.item_pack_type_id", "tb_item_pack_type", "1:N"],
      ["tb_item_product.item_sale_type_id", "tb_item_sale_type", "1:N"],
      ["tb_item_product.status_id", "tb_active_status", "1:N"],
      ["tb_item_product.vat_type_id", "tb_vat_type", "1:N"],
      ["tb_products_sale_price.product_id", "tb_item_product", "1:N"],
    ],
  },

  {
    name: "4. Warehouse & Stock",
    id: "er-warehouse",
    tables: {
      tb_warehouse_type: { x: 40, y: 40, fields: [["warehouse_type_id", "PK"], ["type_name", ""]] },
      tb_warehouse: {
        x: 360, y: 40,
        fields: [["warehouse_id", "PK"], ["warehouse_name", ""], ["warehouse_type_id", "FK"], ["parent_warehouse_id", "FK"], ["branch_id", "FK"]],
      },
      tb_warehouse_stock: {
        x: 720, y: 40,
        fields: [["id", "PK"], ["warehouse_id", "FK"], ["product_id", "FK"], ["quantity", ""]],
      },
      tb_warehouse_control: {
        x: 360, y: 280,
        fields: [["id", "PK"], ["employee_id", "FK"], ["warehouse_id", "FK"]],
      },
      tb_movement_type: { x: 40, y: 280, fields: [["movement_type_id", "PK"], ["type_name", ""]] },
      tb_stock_movement: {
        x: 720, y: 240,
        fields: [["id", "PK"], ["product_id", "FK"], ["branch_id", "FK"], ["movement_type_id", "FK"],
          ["from_warehouse_id", "FK"], ["to_warehouse_id", "FK"], ["quantity", ""], ["performed_by", "FK"]],
      },
    },
    rels: [
      ["tb_warehouse.warehouse_type_id", "tb_warehouse_type", "1:N"],
      ["tb_warehouse.parent_warehouse_id", "tb_warehouse", "1:N"],
      ["tb_warehouse_stock.warehouse_id", "tb_warehouse", "1:N"],
      ["tb_warehouse_control.warehouse_id", "tb_warehouse", "1:N"],
      ["tb_stock_movement.movement_type_id", "tb_movement_type", "1:N"],
      ["tb_stock_movement.from_warehouse_id", "tb_warehouse", "1:N"],
    ],
  },

  {
    name: "5. Supplier & Purchase",
    id: "er-purchase",
    tables: {
      tb_supplier: { x: 40, y: 40, fields: [["supplier_id", "PK"], ["supplier_name", ""], ["phone", ""], ["address", ""]] },
      tb_supplier_product: { x: 40, y: 220, fields: [["id", "PK"], ["supplier_id", "FK"], ["product_id", "FK"]] },
      tb_supplier_product_cost: { x: 40, y: 380, fields: [["id", "PK"], ["supplier_id", "FK"], ["product_id", "FK"], ["cost_price", ""]] },
      tb_purchase: {
        x: 420, y: 40,
        fields: [["purchase_id", "PK"], ["po_number", ""], ["supplier_id", "FK"], ["warehouse_id", "FK"],
          ["branch_id", "FK"], ["status", ""], ["grand_total", ""], ["created_by", "FK"], ["approved_by", "FK"]],
      },
      tb_purchase_detail: {
        x: 820, y: 40,
        fields: [["id", "PK"], ["purchase_id", "FK"], ["item_product_id", "FK"], ["item_pack_type_id", "FK"], ["qty", ""], ["cost_price", ""]],
      },
      tb_purchase_receipt: {
        x: 420, y: 380,
        fields: [["receipt_id", "PK"], ["po_id", "FK"], ["warehouse_id", "FK"], ["received_by", "FK"]],
      },
      tb_purchase_receipt_detail: {
        x: 820, y: 280,
        fields: [["id", "PK"], ["receipt_id", "FK"], ["po_detail_id", "FK"], ["item_product_id", "FK"], ["received_qty", ""]],
      },
      tb_purchase_payment: {
        x: 420, y: 560,
        fields: [["payment_id", "PK"], ["po_id", "FK"], ["amount", ""], ["paid_by", "FK"]],
      },
      tb_purchase_status_log: {
        x: 820, y: 480,
        fields: [["log_id", "PK"], ["po_id", "FK"], ["status", ""], ["changed_by", "FK"]],
      },
    },
    rels: [
      ["tb_supplier_product.supplier_id", "tb_supplier", "1:N"],
      ["tb_supplier_product_cost.supplier_id", "tb_supplier", "1:N"],
      ["tb_purchase.supplier_id", "tb_supplier", "1:N"],
      ["tb_purchase_detail.purchase_id", "tb_purchase", "1:N"],
      ["tb_purchase_receipt.po_id", "tb_purchase", "1:N"],
      ["tb_purchase_receipt_detail.receipt_id", "tb_purchase_receipt", "1:N"],
      ["tb_purchase_payment.po_id", "tb_purchase", "1:N"],
      ["tb_purchase_status_log.po_id", "tb_purchase", "1:N"],
    ],
  },

  {
    name: "6. Stock Request",
    id: "er-request",
    tables: {
      tb_request_type: { x: 40, y: 40, fields: [["request_type_id", "PK"], ["type_name", ""]] },
      tb_request_status: { x: 40, y: 180, fields: [["request_status_id", "PK"], ["status_name", ""]] },
      tb_request: {
        x: 400, y: 40,
        fields: [["request_id", "PK"], ["request_type_id", "FK"], ["request_status_id", "FK"],
          ["from_warehouse_id", "FK"], ["to_warehouse_id", "FK"], ["branch_id", "FK"],
          ["request_by", "FK"], ["approved_by", "FK"], ["picked_by", "FK"], ["received_by", "FK"]],
      },
      tb_request_detail: {
        x: 800, y: 40,
        fields: [["id", "PK"], ["request_id", "FK"], ["warehouse_id", "FK"], ["item_product_id", "FK"],
          ["item_pack_type_id", "FK"], ["qty", ""]],
      },
      tb_request_item_cart: {
        x: 800, y: 300,
        fields: [["id", "PK"], ["warehouse_id", "FK"], ["item_product_id", "FK"], ["item_pack_type_id", "FK"], ["qty", ""]],
      },
    },
    rels: [
      ["tb_request.request_type_id", "tb_request_type", "1:N"],
      ["tb_request.request_status_id", "tb_request_status", "1:N"],
      ["tb_request_detail.request_id", "tb_request", "1:N"],
    ],
  },

  {
    name: "7. Sales & Payment",
    id: "er-sales",
    tables: {
      tb_payment_status: { x: 40, y: 40, fields: [["payment_status_id", "PK"], ["status_name", ""]] },
      tb_payment_type: { x: 40, y: 180, fields: [["payment_type_id", "PK"], ["type_name", ""]] },
      tb_sale_item: {
        x: 400, y: 40,
        fields: [["sale_item_id", "PK"], ["sale_bill_number", ""], ["customer_id", "FK"], ["grand_total_price", ""],
          ["payment_status_id", "FK"], ["payment_type_id", "FK"], ["float_id", "FK"], ["add_by", "FK"]],
      },
      tb_sale_item_detail: {
        x: 800, y: 40,
        fields: [["id", "PK"], ["sale_item_id", "FK"], ["item_product_id", "FK"], ["qty", ""], ["price", ""], ["total", ""]],
      },
    },
    rels: [
      ["tb_sale_item.payment_status_id", "tb_payment_status", "1:N"],
      ["tb_sale_item.payment_type_id", "tb_payment_type", "1:N"],
      ["tb_sale_item_detail.sale_item_id", "tb_sale_item", "1:N"],
    ],
  },

  {
    name: "8. Refund System",
    id: "er-refund",
    tables: {
      tb_refund: {
        x: 40, y: 40,
        fields: [["refund_id", "PK"], ["sale_item_id", "FK"], ["float_id", "FK"], ["refund_amount", ""],
          ["status", ""], ["created_by", "FK"], ["approved_by", "FK"], ["cancelled_by", "FK"]],
      },
      tb_refund_detail: {
        x: 440, y: 40,
        fields: [["id", "PK"], ["refund_id", "FK"], ["sale_item_detail_id", "FK"], ["item_product_id", "FK"],
          ["item_pack_type_id", "FK"], ["warehouse_id", "FK"], ["qty", ""]],
      },
    },
    rels: [
      ["tb_refund_detail.refund_id", "tb_refund", "1:N"],
    ],
  },

  {
    name: "9. Cash Float",
    id: "er-cashfloat",
    tables: {
      tb_cash_float: {
        x: 360, y: 40,
        fields: [["float_id", "PK"], ["employee_id", "FK"], ["opening_balance", ""], ["closing_balance", ""], ["status", ""]],
      },
      tb_cash_denomination: { x: 40, y: 40, fields: [["denomination_id", "PK"], ["amount", ""], ["label", ""]] },
      tb_cash_count: {
        x: 40, y: 220,
        fields: [["count_id", "PK"], ["float_id", "FK"], ["denomination_id", "FK"], ["quantity", ""], ["subtotal", ""], ["count_type", ""]],
      },
      tb_cash_transaction: {
        x: 740, y: 40,
        fields: [["txn_id", "PK"], ["float_id", "FK"], ["type", ""], ["amount", ""], ["performed_by", "FK"]],
      },
      tb_topup_request: {
        x: 740, y: 220,
        fields: [["topup_id", "PK"], ["float_id", "FK"], ["amount", ""], ["requested_by", "FK"], ["approved_by", "FK"]],
      },
      tb_cash_drop: {
        x: 360, y: 280,
        fields: [["drop_id", "PK"], ["float_id", "FK"], ["amount", ""], ["performed_by", "FK"]],
      },
      tb_cash_alert_config: { x: 40, y: 440, fields: [["config_id", "PK"], ["threshold", ""], ["enabled", ""]] },
      tb_cash_alert_log: {
        x: 740, y: 420,
        fields: [["log_id", "PK"], ["float_id", "FK"], ["alert_type", ""], ["message", ""]],
      },
      tb_activity_log: {
        x: 360, y: 460,
        fields: [["log_id", "PK"], ["employee_id", "FK"], ["action", ""], ["detail", ""], ["created_at", ""]],
      },
    },
    rels: [
      ["tb_cash_count.float_id", "tb_cash_float", "1:N"],
      ["tb_cash_count.denomination_id", "tb_cash_denomination", "1:N"],
      ["tb_cash_transaction.float_id", "tb_cash_float", "1:N"],
      ["tb_topup_request.float_id", "tb_cash_float", "1:N"],
      ["tb_cash_drop.float_id", "tb_cash_float", "1:N"],
      ["tb_cash_alert_log.float_id", "tb_cash_float", "1:N"],
    ],
  },

  {
    name: "10. Membership & Points",
    id: "er-membership",
    tables: {
      tb_membership_tier: {
        x: 40, y: 40,
        fields: [["tier_id", "PK"], ["tier_name", ""], ["min_spent", ""], ["max_spent", ""], ["earn_multiplier", ""]],
      },
      tb_customer: {
        x: 400, y: 40,
        fields: [["customer_id", "PK"], ["customer_name", ""], ["phone", ""], ["tier_id", "FK"], ["group_id", "FK"],
          ["points", ""], ["total_spent", ""]],
      },
      tb_points_transaction: {
        x: 800, y: 40,
        fields: [["txn_id", "PK"], ["customer_id", "FK"], ["txn_type", ""], ["points", ""], ["balance_after", ""]],
      },
    },
    rels: [
      ["tb_customer.tier_id", "tb_membership_tier", "1:N"],
      ["tb_points_transaction.customer_id", "tb_customer", "1:N"],
    ],
  },

  {
    name: "11. Pricing & Promotions",
    id: "er-pricing",
    tables: {
      tb_customer_group: { x: 40, y: 40, fields: [["group_id", "PK"], ["group_name", ""]] },
      tb_customer_group_price: {
        x: 40, y: 200,
        fields: [["id", "PK"], ["group_id", "FK"], ["item_product_id", "FK"], ["price", ""]],
      },
      tb_quantity_price: {
        x: 40, y: 380,
        fields: [["id", "PK"], ["item_product_id", "FK"], ["min_qty", ""], ["price", ""]],
      },
      tb_promotion: {
        x: 440, y: 40,
        fields: [["promo_id", "PK"], ["promo_name", ""], ["promo_type", ""], ["start_date", ""], ["end_date", ""]],
      },
      tb_promotion_item: {
        x: 840, y: 40,
        fields: [["id", "PK"], ["promo_id", "FK"], ["item_product_id", "FK"], ["item_product_category_id", "FK"], ["discount", ""]],
      },
      tb_expiry_discount_rule: { x: 440, y: 300, fields: [["rule_id", "PK"], ["days_before", ""], ["discount_percent", ""]] },
      tb_price_history: {
        x: 440, y: 460,
        fields: [["id", "PK"], ["item_product_id", "FK"], ["old_price", ""], ["new_price", ""], ["changed_at", ""]],
      },
      tb_expiry_action_log: {
        x: 840, y: 300,
        fields: [["id", "PK"], ["item_product_id", "FK"], ["action", ""], ["performed_by", "FK"]],
      },
    },
    rels: [
      ["tb_customer_group_price.group_id", "tb_customer_group", "1:N"],
      ["tb_promotion_item.promo_id", "tb_promotion", "1:N"],
    ],
  },

  {
    name: "12. Inventory Management",
    id: "er-inventory",
    tables: {
      tb_stock_take: {
        x: 40, y: 40,
        fields: [["stock_take_id", "PK"], ["warehouse_id", "FK"], ["branch_id", "FK"], ["status", ""],
          ["created_by", "FK"], ["completed_by", "FK"], ["adjusted_by", "FK"]],
      },
      tb_stock_take_detail: {
        x: 440, y: 40,
        fields: [["id", "PK"], ["stock_take_id", "FK"], ["item_product_id", "FK"], ["system_qty", ""],
          ["counted_qty", ""], ["counted_by", "FK"]],
      },
      tb_stock_alert_config: {
        x: 40, y: 320,
        fields: [["config_id", "PK"], ["item_product_id", "FK"], ["warehouse_id", "FK"], ["min_qty", ""]],
      },
    },
    rels: [
      ["tb_stock_take_detail.stock_take_id", "tb_stock_take", "1:N"],
    ],
  },

  {
    name: "13. Settings & Logs",
    id: "er-settings",
    tables: {
      tb_settings: {
        x: 40, y: 40,
        fields: [["setting_id", "PK"], ["store_name", ""], ["vat_inclusive", ""], ["points_enabled", ""],
          ["points_earn_per", ""], ["currency_code", ""]],
      },
      tb_activity_log: {
        x: 440, y: 40,
        fields: [["log_id", "PK"], ["employee_id", "FK"], ["action", ""], ["module", ""], ["detail", ""], ["created_at", ""]],
      },
    },
    rels: [],
  },
];

// ─── XML builders ───────────────────────────────────────────
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function buildTable(tableId, name, def) {
  const n = def.fields.length;
  const h = 30 + n * ROW_H;
  let xml = `        <mxCell id="${tableId}" value="${esc(name)}" style="shape=table;startSize=30;container=1;collapsible=0;childLayout=tableLayout;fontSize=13;fontStyle=1;fillColor=${COLORS.fill};strokeColor=${COLORS.stroke};" vertex="1" parent="1">\n`;
  xml += `          <mxGeometry x="${def.x}" y="${def.y}" width="${COL_W}" height="${h}" as="geometry" />\n        </mxCell>\n`;
  def.fields.forEach(([fname, key], i) => {
    const rowId = `${tableId}-r${i}`;
    const y = 30 + i * ROW_H;
    xml += `        <mxCell id="${rowId}" value="" style="shape=tableRow;horizontal=0;startSize=0;swimlaneHead=0;swimlaneBody=0;strokeColor=inherit;top=0;left=0;bottom=0;right=0;collapsible=0;dropTarget=0;fillColor=none;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontSize=12;" vertex="1" parent="${tableId}">\n`;
    xml += `          <mxGeometry y="${y}" width="${COL_W}" height="${ROW_H}" as="geometry" />\n        </mxCell>\n`;
    // key cell
    const keyStyle = key === "PK" ? "fontStyle=5;" : key === "FK" ? "fontStyle=2;" : "";
    xml += `        <mxCell id="${rowId}-k" value="${esc(key)}" style="shape=partialRectangle;html=1;whiteSpace=wrap;connectable=0;strokeColor=inherit;overflow=hidden;fillColor=none;top=0;left=0;bottom=0;right=0;pointerEvents=1;fontSize=11;${keyStyle}" vertex="1" parent="${rowId}">\n`;
    xml += `          <mxGeometry width="${KEY_W}" height="${ROW_H}" as="geometry" />\n        </mxCell>\n`;
    // name cell
    const nameStyle = key === "PK" ? "fontStyle=5;" : key === "FK" ? "fontStyle=2;" : "";
    xml += `        <mxCell id="${rowId}-n" value="${esc(fname)}" style="shape=partialRectangle;html=1;whiteSpace=wrap;connectable=0;strokeColor=inherit;overflow=hidden;fillColor=none;top=0;left=0;bottom=0;right=0;pointerEvents=1;fontSize=11;align=left;spacingLeft=6;${nameStyle}" vertex="1" parent="${rowId}">\n`;
    xml += `          <mxGeometry x="${KEY_W}" width="${COL_W - KEY_W}" height="${ROW_H}" as="geometry" />\n        </mxCell>\n`;
  });
  return xml;
}

function fieldRowId(page, table, field) {
  const def = page.tables[table];
  const idx = def.fields.findIndex((f) => f[0] === field);
  return idx >= 0 ? `${page.id}__${table}-r${idx}` : `${page.id}__${table}`;
}

function buildPage(page) {
  let xml = `  <diagram name="${esc(page.name)}" id="${page.id}">\n`;
  xml += `    <mxGraphModel dx="1422" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1400" pageHeight="900" math="0" shadow="0">\n`;
  xml += `      <root>\n        <mxCell id="0" />\n        <mxCell id="1" parent="0" />\n`;
  for (const [t, def] of Object.entries(page.tables)) {
    xml += buildTable(`${page.id}__${t}`, t, def);
  }
  let ri = 0;
  for (const [from, toTable, card] of page.rels) {
    const [fromTable, fromField] = from.split(".");
    const src = fieldRowId(page, fromTable, fromField);
    // target: PK row of toTable
    const toDef = page.tables[toTable];
    const pkIdx = toDef.fields.findIndex((f) => f[1] === "PK");
    const tgt = `${page.id}__${toTable}-r${pkIdx >= 0 ? pkIdx : 0}`;
    const startArrow = card === "N:M" ? "ERmany" : "ERmany";
    const endArrow = card === "1:1" ? "ERone" : "ERone";
    xml += `        <mxCell id="${page.id}-rel${ri}" value="${card}" style="edgeStyle=entityRelationEdgeStyle;fontSize=11;html=1;endArrow=${endArrow};startArrow=${startArrow};rounded=0;" edge="1" parent="1" source="${src}" target="${tgt}">\n`;
    xml += `          <mxGeometry relative="1" as="geometry" />\n        </mxCell>\n`;
    ri++;
  }
  xml += `      </root>\n    </mxGraphModel>\n  </diagram>\n`;
  return xml;
}

let out = `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile host="app.diagrams.net" modified="2026-06-03" agent="malin-pos-generator" version="24.0.0" type="device">\n`;
for (const page of pages) out += buildPage(page);
out += `</mxfile>\n`;

writeFileSync(join(__dirname, "er-diagram.drawio"), out, "utf8");
console.log("✅ er-diagram.drawio created — " + pages.length + " pages, " +
  pages.reduce((a, p) => a + Object.keys(p.tables).length, 0) + " tables");
