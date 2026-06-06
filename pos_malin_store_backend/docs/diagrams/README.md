# 📊 Malin POS — Diagrams (Draw.io / diagrams.net)

ໂຟນເດີນີ້ບັນຈຸແຜນຜັງລະບົບ POS Malin Store ໃນຮູບແບບ `.drawio` (XML)
ທີ່ສ້າງຂຶ້ນອັດຕະໂນມັດຈາກ Sequelize models + migrations ຂອງ backend.

## 📁 ໄຟລ໌ໃນໂຟນເດີນີ້

| ໄຟລ໌ | ເນື້ອໃນ | ຈຳນວນໜ້າ |
|------|---------|-----------|
| `er-diagram.drawio` | ER Diagrams — 13 subsystems (72 tables) | 13 |
| `dfd-diagram.drawio` | DFD — Level 0, 1, 2 (Sale, Purchase, Request, Refund, Cash, Stock Take) | 8 |
| `system-architecture.drawio` | ສະຖາປັດຕະຍະກຳລະບົບ (High-level, Modules, Layers) | 3 |
| `generate-er.mjs` | Script ສ້າງ ER diagram | — |
| `generate-dfd.mjs` | Script ສ້າງ DFD | — |
| `generate-arch.mjs` | Script ສ້າງ Architecture | — |

### 🗂️ ER Diagram — 13 Pages
1. Auth & Permission · 2. Location & Branch · 3. Product Catalog · 4. Warehouse & Stock ·
5. Supplier & Purchase · 6. Stock Request · 7. Sales & Payment · 8. Refund System ·
9. Cash Float · 10. Membership & Points · 11. Pricing & Promotions · 12. Inventory Management ·
13. Settings & Logs

### 🔄 DFD — 8 Pages
1. Context (Level 0) · 2. Main Processes (Level 1) · 3. Sale Flow · 4. Purchase Order ·
5. Stock Request · 6. Refund · 7. Cash Float · 8. Stock Take

---

## 🖥️ ວິທີເປີດໃນ Draw.io

**ທາງເລືອກ A — ເວັບ (ງ່າຍສຸດ)**
1. ໄປທີ່ <https://app.diagrams.net>
2. `File → Open From → Device` ແລ້ວເລືອກໄຟລ໌ `.drawio`
3. ສະຫຼັບໜ້າ (pages) ໄດ້ທີ່ແຖບດ້ານລຸ່ມ

**ທາງເລືອກ B — VS Code**
1. ຕິດຕັ້ງ extension **"Draw.io Integration"** (hediet.vscode-drawio)
2. ເປີດໄຟລ໌ `.drawio` ໄດ້ໂດຍກົງໃນ editor

**ທາງເລືອກ C — Desktop App**
- ດາວໂຫຼດ [drawio-desktop](https://github.com/jgraph/drawio-desktop/releases) ແລ້ວເປີດໄຟລ໌

---

## 📤 ວິທີ Export ເປັນ PNG / PDF

ໃນ Draw.io:
1. `File → Export as → PNG…` (ຫຼື `PDF…`, `SVG…`)
2. ຕັ້ງຄ່າ:
   - **Zoom**: 100–200% (PNG ໃຫ້ຊັດ)
   - **Border Width**: 10
   - ✅ **Include a copy of my diagram** (ຖ້າຢາກ edit ຄືນພາຍຫຼັງ)
   - ສຳລັບ PDF ຫຼາຍໜ້າ: ເລືອກ **"All Pages"**
3. ກົດ **Export**

> 💡 ສຳລັບເອກະສານລາຍງານ → export ເປັນ **PDF (All Pages)** ຈະໄດ້ທຸກໜ້າໃນໄຟລ໌ດຽວ.

---

## 🔧 ວິທີ Update Diagrams

Diagrams ຖືກສ້າງຈາກ script ສະນັ້ນ **ບໍ່ຄວນແກ້ XML ໂດຍກົງ** ຖ້າຢາກໃຫ້ sync ກັບ code.

### ແກ້ໄຂຜ່ານ script (ແນະນຳ)
1. ເປີດ `generate-er.mjs` / `generate-dfd.mjs` / `generate-arch.mjs`
2. ແກ້ object `pages` (ເພີ່ມ table / field / relationship / process / flow)
3. Run ໃໝ່:
   ```bash
   node docs/diagrams/generate-er.mjs
   node docs/diagrams/generate-dfd.mjs
   node docs/diagrams/generate-arch.mjs
   ```
4. ໄຟລ໌ `.drawio` ຈະຖືກສ້າງທັບໃໝ່

### ໂຄງສ້າງຂໍ້ມູນໃນ `generate-er.mjs`
```js
tb_table_name: {
  x: 40, y: 40,                       // ຕຳແໜ່ງ
  fields: [
    ["column_id", "PK"],              // Primary Key (bold + underline)
    ["other_id", "FK"],               // Foreign Key (italic)
    ["normal_field", ""],             // field ທຳມະດາ
  ],
},
// relationships:
rels: [
  ["tb_child.fk_field", "tb_parent", "1:N"],   // One-to-Many
]
```

### ສີໝວດໝູ່ (ມາດຕະຖານ)
| ປະເພດ | ສີ |
|-------|-----|
| Tables (ER) | ຟ້າ `#dae8fc` |
| Process (DFD) | ຂຽວ `#d5e8d4` |
| External Entity (DFD) | ເຫຼືອງ `#fff2cc` |
| Data Store (DFD) | ຂາວ `#ffffff` |
| Database (Arch) | ຟ້າ cylinder |
| External Service | ແດງ `#f8cecc` |

---

## ✅ ໝາຍເຫດ
- ໄຟລ໌ທັງໝົດ validate ເປັນ XML ຖືກຕ້ອງ ແລະ import ເຂົ້າ Draw.io ໄດ້ໂດຍບໍ່ error.
- ER ໃຊ້ shape=table ມາດຕະຖານ → ສະແດງ PK/FK ແລະ relationship lines (ERone/ERmany).
- DFD ໃຊ້ Yourdon notation (rectangle / ellipse / open data-store).
- ສ້າງເມື່ອ: 2026-06-03
