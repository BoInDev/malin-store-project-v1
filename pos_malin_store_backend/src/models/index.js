import sequelize from "../config/db.config.js";

// Auth & Permission
import Role from "./role.model.js";
import Position from "./position.model.js";
import Depart from "./depart.model.js";
import Employee from "./employee.model.js";
import Customer from "./customer.model.js";
import HeaderTitle from "./headerTitle.model.js";
import SubHeader from "./subHeader.model.js";
import PageTitle from "./pageTitle.model.js";
import RoleUsePage from "./roleUsePage.model.js";
import PermissionAction from "./permissionAction.model.js";
import UserPermissionOverride from "./userPermissionOverride.model.js";
import VatType from "./vatType.model.js";
import Settings from "./settings.model.js";
import MembershipTier from "./membershipTier.model.js";
import PointsTransaction from "./pointsTransaction.model.js";

// Location
import Province from "./province.model.js";
import District from "./district.model.js";
import Village from "./village.model.js";
import Branch from "./branch.model.js";

// Master
import ActiveStatus from "./activeStatus.model.js";

// Product
import ItemProductCategory from "./itemProductCategory.model.js";
import ItemPackType from "./itemPackType.model.js";
import ItemSaleType from "./itemSaleType.model.js";
import ItemProduct from "./itemProduct.model.js";
import ProductsSalePrice from "./productsSalePrice.model.js";

// Warehouse
import WarehouseType from "./warehouseType.model.js";
import Warehouse from "./warehouse.model.js";
import WarehouseStock from "./warehouseStock.model.js";
import WarehouseControl from "./warehouseControl.model.js";
import MovementType from "./movementType.model.js";
import StockMovement from "./stockMovement.model.js";

// Supplier
import Supplier from "./supplier.model.js";
import SupplierProduct from "./supplierProduct.model.js";
import SupplierProductCost from "./supplierProductCost.model.js";

// Purchase
import Purchase from "./purchase.model.js";
import PurchaseDetail from "./purchaseDetail.model.js";
import PurchaseItemCart from "./purchaseItemCart.model.js";
import PurchaseItemPart from "./purchaseItemPart.model.js";
import PurchaseReceipt from "./purchaseReceipt.model.js";
import PurchaseReceiptDetail from "./purchaseReceiptDetail.model.js";
import PurchasePayment from "./purchasePayment.model.js";
import PurchaseStatusLog from "./purchaseStatusLog.model.js";

// Request
import RequestType from "./requestType.model.js";
import RequestStatus from "./requestStatus.model.js";
import Request from "./request.model.js";
import RequestDetail from "./requestDetail.model.js";
import RequestItemCart from "./requestItemCart.model.js";

// Sale & Payment
import PaymentStatus from "./paymentStatus.model.js";
import PaymentType from "./paymentType.model.js";
import SaleItem from "./saleItem.model.js";
import SaleItemDetail from "./saleItemDetail.model.js";

// Refund System
import Refund from "./refund.model.js";
import RefundDetail from "./refundDetail.model.js";

// Cash Float & Activity Log
import CashFloat from "./cashFloat.model.js";
import CashDenomination from "./cashDenomination.model.js";
import CashCount from "./cashCount.model.js";
import CashTransaction from "./cashTransaction.model.js";
import TopupRequest from "./topupRequest.model.js";
import CashDrop from "./cashDrop.model.js";
import CashAlertConfig from "./cashAlertConfig.model.js";
import CashAlertLog from "./cashAlertLog.model.js";
import ActivityLog from "./activityLog.model.js";

// Management System
import StockTake from "./stockTake.model.js";
import StockTakeDetail from "./stockTakeDetail.model.js";
import StockAlertConfig from "./stockAlertConfig.model.js";

// Pricing & Promotions
import CustomerGroup from "./customerGroup.model.js";
import CustomerGroupPrice from "./customerGroupPrice.model.js";
import QuantityPrice from "./quantityPrice.model.js";
import Promotion from "./promotion.model.js";
import PromotionItem from "./promotionItem.model.js";
import ExpiryDiscountRule from "./expiryDiscountRule.model.js";
import PriceHistory from "./priceHistory.model.js";
import ExpiryActionLog from "./expiryActionLog.model.js";

// ==========================================================
// 🔐 Auth & Permission Associations
// ==========================================================

// Role - Employee (1:N)
Role.hasMany(Employee, { foreignKey: "role_id", as: "employees" });
Employee.belongsTo(Role, { foreignKey: "role_id", as: "role" });

// Role - Customer (1:N)
Role.hasMany(Customer, { foreignKey: "role_id", as: "customers" });
Customer.belongsTo(Role, { foreignKey: "role_id", as: "role" });

// Depart - Employee (1:N)
Depart.hasMany(Employee, { foreignKey: "depart_id", as: "employees" });
Employee.belongsTo(Depart, { foreignKey: "depart_id", as: "depart" });

// Position - Employee (1:N)
Position.hasMany(Employee, { foreignKey: "position_id", as: "employees" });
Employee.belongsTo(Position, { foreignKey: "position_id", as: "position" });

// Warehouse - Employee (1:N) — ພະນັກງານສັງກັດສາງ
Warehouse.hasMany(Employee, { foreignKey: "warehouse_id", as: "assignedEmployees" });
Employee.belongsTo(Warehouse, { foreignKey: "warehouse_id", as: "warehouse" });

// HeaderTitle - SubHeader (1:N)
HeaderTitle.hasMany(SubHeader, { foreignKey: "header_title_id", as: "subHeaders" });
SubHeader.belongsTo(HeaderTitle, { foreignKey: "header_title_id", as: "headerTitle" });

// SubHeader - PageTitle (1:N)
SubHeader.hasMany(PageTitle, { foreignKey: "sub_header_id", as: "pageTitles" });
PageTitle.belongsTo(SubHeader, { foreignKey: "sub_header_id", as: "subHeader" });

// RoleUsePage - Role, HeaderTitle, SubHeader, PageTitle, PermissionAction
Role.hasMany(RoleUsePage, { foreignKey: "role_id", as: "permissions" });
RoleUsePage.belongsTo(Role, { foreignKey: "role_id", as: "role" });
RoleUsePage.belongsTo(HeaderTitle, { foreignKey: "header_title_id", as: "headerTitle" });
RoleUsePage.belongsTo(SubHeader, { foreignKey: "sub_header_id", as: "subHeader" });
RoleUsePage.belongsTo(PageTitle, { foreignKey: "page_title_id", as: "pageTitle" });
RoleUsePage.belongsTo(PermissionAction, { foreignKey: "action_id", as: "action" });
PermissionAction.hasMany(RoleUsePage, { foreignKey: "action_id", as: "rolePermissions" });

// UserPermissionOverride - PageTitle, PermissionAction
UserPermissionOverride.belongsTo(PageTitle, { foreignKey: "page_title_id", as: "pageTitle" });
UserPermissionOverride.belongsTo(PermissionAction, { foreignKey: "action_id", as: "action" });

// ==========================================================
// 📍 Location Associations
// ==========================================================

// Province - District (1:N)
Province.hasMany(District, { foreignKey: "province_id", as: "districts" });
District.belongsTo(Province, { foreignKey: "province_id", as: "province" });

// District - Village (1:N)
District.hasMany(Village, { foreignKey: "district_id", as: "villages" });
Village.belongsTo(District, { foreignKey: "district_id", as: "district" });

// Province - Village (1:N)
Province.hasMany(Village, { foreignKey: "province_id", as: "villages" });
Village.belongsTo(Province, { foreignKey: "province_id", as: "province" });

// Village - Branch (1:N)
Village.hasMany(Branch, { foreignKey: "village_id", as: "branches" });
Branch.belongsTo(Village, { foreignKey: "village_id", as: "village" });

// ==========================================================
// 📦 Product Associations
// ==========================================================

// ItemProductCategory - ItemProduct (1:N)
ItemProductCategory.hasMany(ItemProduct, {
  foreignKey: "item_product_category_id",
  as: "products",
});
ItemProduct.belongsTo(ItemProductCategory, {
  foreignKey: "item_product_category_id",
  as: "category",
});

// ItemPackType - ItemProduct (1:N) - pack_type
ItemPackType.hasMany(ItemProduct, { foreignKey: "item_pack_type_id", as: "products" });
ItemProduct.belongsTo(ItemPackType, { foreignKey: "item_pack_type_id", as: "packType" });

// ItemPackType - ItemProduct - base_pack_type
ItemProduct.belongsTo(ItemPackType, {
  foreignKey: "base_item_pack_type_id",
  as: "basePackType",
});

// ItemSaleType - ItemProduct (1:N)
ItemSaleType.hasMany(ItemProduct, { foreignKey: "item_sale_type_id", as: "products" });
ItemProduct.belongsTo(ItemSaleType, { foreignKey: "item_sale_type_id", as: "saleType" });

// ActiveStatus - ItemProduct (1:N)
ActiveStatus.hasMany(ItemProduct, { foreignKey: "status_id", as: "products" });
ItemProduct.belongsTo(ActiveStatus, { foreignKey: "status_id", as: "status" });

// MembershipTier - Customer (1:N)
MembershipTier.hasMany(Customer, { foreignKey: "tier_id", as: "customers" });
Customer.belongsTo(MembershipTier, { foreignKey: "tier_id", as: "tier" });

// Customer - PointsTransaction (1:N)
Customer.hasMany(PointsTransaction, { foreignKey: "customer_id", as: "pointsTransactions" });
PointsTransaction.belongsTo(Customer, { foreignKey: "customer_id", as: "customer" });

// VatType - ItemProduct (1:N)
VatType.hasMany(ItemProduct, { foreignKey: "vat_type_id", as: "products" });
ItemProduct.belongsTo(VatType, { foreignKey: "vat_type_id", as: "vatType" });

// ItemProduct - ProductsSalePrice (1:N)
ItemProduct.hasMany(ProductsSalePrice, { foreignKey: "product_id", as: "salePrices" });
ProductsSalePrice.belongsTo(ItemProduct, { foreignKey: "product_id", as: "product" });

// Branch - ProductsSalePrice (1:N)
Branch.hasMany(ProductsSalePrice, { foreignKey: "branch_id", as: "salePrices" });
ProductsSalePrice.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });

// ==========================================================
// 🏪 Warehouse & Stock Associations
// ==========================================================

// WarehouseType - Warehouse (1:N)
WarehouseType.hasMany(Warehouse, { foreignKey: "warehouse_type_id", as: "warehouses" });
Warehouse.belongsTo(WarehouseType, { foreignKey: "warehouse_type_id", as: "warehouseType" });

// Warehouse hierarchy (self-referential): parent <-> children
Warehouse.belongsTo(Warehouse, { foreignKey: "parent_warehouse_id", as: "parent" });
Warehouse.hasMany(Warehouse, { foreignKey: "parent_warehouse_id", as: "children" });

// Branch - Warehouse (1:N)
Branch.hasMany(Warehouse, { foreignKey: "branch_id", as: "warehouses" });
Warehouse.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });

// Warehouse - WarehouseStock (1:N)
Warehouse.hasMany(WarehouseStock, { foreignKey: "warehouse_id", as: "stocks" });
WarehouseStock.belongsTo(Warehouse, { foreignKey: "warehouse_id", as: "warehouse" });

// ItemProduct - WarehouseStock (1:N)
ItemProduct.hasMany(WarehouseStock, { foreignKey: "product_id", as: "stocks" });
WarehouseStock.belongsTo(ItemProduct, { foreignKey: "product_id", as: "product" });

// WarehouseControl - Employee, Warehouse
Employee.hasMany(WarehouseControl, { foreignKey: "employee_id", as: "warehouseControls" });
WarehouseControl.belongsTo(Employee, { foreignKey: "employee_id", as: "employee" });
Warehouse.hasMany(WarehouseControl, { foreignKey: "warehouse_id", as: "controls" });
WarehouseControl.belongsTo(Warehouse, { foreignKey: "warehouse_id", as: "warehouse" });

// StockMovement Associations
ItemProduct.hasMany(StockMovement, { foreignKey: "product_id", as: "movements" });
StockMovement.belongsTo(ItemProduct, { foreignKey: "product_id", as: "product" });

Branch.hasMany(StockMovement, { foreignKey: "branch_id", as: "movements" });
StockMovement.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });

MovementType.hasMany(StockMovement, { foreignKey: "movement_type_id", as: "movements" });
StockMovement.belongsTo(MovementType, { foreignKey: "movement_type_id", as: "movementType" });

Employee.hasMany(StockMovement, { foreignKey: "employee_id", as: "movements" });
StockMovement.belongsTo(Employee, { foreignKey: "employee_id", as: "employee" });

// StockMovement new warehouse associations
StockMovement.belongsTo(Warehouse, { foreignKey: "from_warehouse_id", as: "fromWarehouse" });
StockMovement.belongsTo(Warehouse, { foreignKey: "to_warehouse_id", as: "toWarehouse" });
StockMovement.belongsTo(Employee, { foreignKey: "performed_by", as: "performer" });

// ==========================================================
// 🛒 Supplier & Purchase Associations
// ==========================================================

// Supplier - SupplierProduct (1:N)
Supplier.hasMany(SupplierProduct, { foreignKey: "supplier_id", as: "supplierProducts" });
SupplierProduct.belongsTo(Supplier, { foreignKey: "supplier_id", as: "supplier" });

// ItemProduct - SupplierProduct (1:N)
ItemProduct.hasMany(SupplierProduct, { foreignKey: "product_id", as: "supplierProducts" });
SupplierProduct.belongsTo(ItemProduct, { foreignKey: "product_id", as: "product" });

// Supplier - SupplierProductCost
Supplier.hasMany(SupplierProductCost, { foreignKey: "supplier_id", as: "productCosts" });
SupplierProductCost.belongsTo(Supplier, { foreignKey: "supplier_id", as: "supplier" });

// ItemProduct - SupplierProductCost
ItemProduct.hasMany(SupplierProductCost, { foreignKey: "product_id", as: "supplierCosts" });
SupplierProductCost.belongsTo(ItemProduct, { foreignKey: "product_id", as: "product" });

// Purchase ↔ Supplier
Supplier.hasMany(Purchase, { foreignKey: "supplier_id", as: "purchases" });
Purchase.belongsTo(Supplier, { foreignKey: "supplier_id", as: "supplier" });

// Purchase ↔ Warehouse
Warehouse.hasMany(Purchase, { foreignKey: "warehouse_id", as: "purchases" });
Purchase.belongsTo(Warehouse, { foreignKey: "warehouse_id", as: "warehouse" });

// Purchase ↔ Branch
Branch.hasMany(Purchase, { foreignKey: "branch_id", as: "purchases" });
Purchase.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });

// Purchase ↔ Employee (creator, approver)
Employee.hasMany(Purchase, { foreignKey: "created_by", as: "createdPurchases" });
Purchase.belongsTo(Employee, { foreignKey: "created_by", as: "creator" });
Purchase.belongsTo(Employee, { foreignKey: "approved_by", as: "approver" });

// Purchase - PurchaseDetail (1:N)
Purchase.hasMany(PurchaseDetail, { foreignKey: "purchase_id", as: "details" });
PurchaseDetail.belongsTo(Purchase, { foreignKey: "purchase_id", as: "purchase" });

// PurchaseDetail - ItemProduct, ItemPackType
ItemProduct.hasMany(PurchaseDetail, { foreignKey: "item_product_id", as: "purchaseDetails" });
PurchaseDetail.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
ItemPackType.hasMany(PurchaseDetail, { foreignKey: "item_pack_type_id", as: "purchaseDetails" });
PurchaseDetail.belongsTo(ItemPackType, { foreignKey: "item_pack_type_id", as: "packType" });

// PurchaseItemCart - ItemProduct, ItemPackType
ItemProduct.hasMany(PurchaseItemCart, { foreignKey: "item_product_id", as: "purchaseItemCarts" });
PurchaseItemCart.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
ItemPackType.hasMany(PurchaseItemCart, { foreignKey: "item_pack_type_id", as: "purchaseItemCarts" });
PurchaseItemCart.belongsTo(ItemPackType, { foreignKey: "item_pack_type_id", as: "packType" });

// Purchase - PurchaseItemPart (Batch/Lot)
Purchase.hasMany(PurchaseItemPart, { foreignKey: "purchase_id", as: "parts" });
PurchaseItemPart.belongsTo(Purchase, { foreignKey: "purchase_id", as: "purchase" });
ItemProduct.hasMany(PurchaseItemPart, { foreignKey: "product_id", as: "purchaseParts" });
PurchaseItemPart.belongsTo(ItemProduct, { foreignKey: "product_id", as: "product" });

// Purchase ↔ Receipts (GRN)
Purchase.hasMany(PurchaseReceipt, { foreignKey: "po_id", as: "receipts" });
PurchaseReceipt.belongsTo(Purchase, { foreignKey: "po_id", as: "purchase" });
PurchaseReceipt.belongsTo(Employee, { foreignKey: "received_by", as: "receiver" });
PurchaseReceipt.belongsTo(Warehouse, { foreignKey: "warehouse_id", as: "warehouse" });

// PurchaseReceipt ↔ Details
PurchaseReceipt.hasMany(PurchaseReceiptDetail, { foreignKey: "receipt_id", as: "details" });
PurchaseReceiptDetail.belongsTo(PurchaseReceipt, { foreignKey: "receipt_id", as: "receipt" });
PurchaseReceiptDetail.belongsTo(PurchaseDetail, { foreignKey: "po_detail_id", as: "poDetail" });
PurchaseReceiptDetail.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });

// Purchase ↔ Payments
Purchase.hasMany(PurchasePayment, { foreignKey: "po_id", as: "payments" });
PurchasePayment.belongsTo(Purchase, { foreignKey: "po_id", as: "purchase" });
PurchasePayment.belongsTo(Employee, { foreignKey: "paid_by", as: "payer" });

// Purchase ↔ Status Log
Purchase.hasMany(PurchaseStatusLog, { foreignKey: "po_id", as: "statusLogs" });
PurchaseStatusLog.belongsTo(Purchase, { foreignKey: "po_id", as: "purchase" });
PurchaseStatusLog.belongsTo(Employee, { foreignKey: "changed_by", as: "changer" });

// ==========================================================
// 📋 Request Associations
// ==========================================================

// RequestType - Request
RequestType.hasMany(Request, { foreignKey: "request_type_id", as: "requests" });
Request.belongsTo(RequestType, { foreignKey: "request_type_id", as: "requestType" });

// RequestStatus - Request
RequestStatus.hasMany(Request, { foreignKey: "request_status_id", as: "requests" });
Request.belongsTo(RequestStatus, { foreignKey: "request_status_id", as: "requestStatus" });

// Request workflow associations
Request.belongsTo(Warehouse, { foreignKey: "from_warehouse_id", as: "fromWarehouse" });
Request.belongsTo(Warehouse, { foreignKey: "to_warehouse_id", as: "toWarehouse" });
Request.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });
Request.belongsTo(Employee, { foreignKey: "request_by", as: "creator" });
Request.belongsTo(Employee, { foreignKey: "approved_by", as: "approver" });
Request.belongsTo(Employee, { foreignKey: "rejected_by", as: "rejecter" });
Request.belongsTo(Employee, { foreignKey: "picked_by", as: "picker" });
Request.belongsTo(Employee, { foreignKey: "received_by", as: "receiver" });

// Request - RequestDetail
Request.hasMany(RequestDetail, { foreignKey: "request_id", as: "details" });
RequestDetail.belongsTo(Request, { foreignKey: "request_id", as: "request" });

// RequestDetail relations
Warehouse.hasMany(RequestDetail, { foreignKey: "warehouse_id", as: "requestDetails" });
RequestDetail.belongsTo(Warehouse, { foreignKey: "warehouse_id", as: "warehouse" });
ItemProduct.hasMany(RequestDetail, { foreignKey: "item_product_id", as: "requestDetails" });
RequestDetail.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
ItemPackType.hasMany(RequestDetail, { foreignKey: "item_pack_type_id", as: "requestDetails" });
RequestDetail.belongsTo(ItemPackType, { foreignKey: "item_pack_type_id", as: "packType" });

// RequestItemCart relations
Warehouse.hasMany(RequestItemCart, { foreignKey: "warehouse_id", as: "requestItemCarts" });
RequestItemCart.belongsTo(Warehouse, { foreignKey: "warehouse_id", as: "warehouse" });
ItemProduct.hasMany(RequestItemCart, {
  foreignKey: "item_product_id",
  as: "requestItemCarts",
});
RequestItemCart.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
ItemPackType.hasMany(RequestItemCart, {
  foreignKey: "item_pack_type_id",
  as: "requestItemCarts",
});
RequestItemCart.belongsTo(ItemPackType, { foreignKey: "item_pack_type_id", as: "packType" });

// ==========================================================
// 💰 Sale Associations
// ==========================================================

// Customer - SaleItem
Customer.hasMany(SaleItem, { foreignKey: "customer_id", as: "sales" });
SaleItem.belongsTo(Customer, { foreignKey: "customer_id", as: "customer" });

// PaymentStatus - SaleItem
PaymentStatus.hasMany(SaleItem, { foreignKey: "payment_status_id", as: "sales" });
SaleItem.belongsTo(PaymentStatus, { foreignKey: "payment_status_id", as: "paymentStatus" });

// PaymentType - SaleItem
PaymentType.hasMany(SaleItem, { foreignKey: "payment_type_id", as: "sales" });
SaleItem.belongsTo(PaymentType, { foreignKey: "payment_type_id", as: "paymentType" });

// Employee - SaleItem (add_by)
Employee.hasMany(SaleItem, { foreignKey: "add_by", as: "sales" });
SaleItem.belongsTo(Employee, { foreignKey: "add_by", as: "employee" });

// SaleItem - SaleItemDetail
SaleItem.hasMany(SaleItemDetail, { foreignKey: "sale_item_id", as: "details" });
SaleItemDetail.belongsTo(SaleItem, { foreignKey: "sale_item_id", as: "sale" });

// ItemProduct - SaleItemDetail
ItemProduct.hasMany(SaleItemDetail, { foreignKey: "item_product_id", as: "saleDetails" });
SaleItemDetail.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });

// ==========================================================
// 🔄 Refund System Associations
// ==========================================================

// SaleItem - Refund (1:N)
SaleItem.hasMany(Refund, { foreignKey: "sale_item_id", as: "refunds" });
Refund.belongsTo(SaleItem, { foreignKey: "sale_item_id", as: "sale" });

// Refund - RefundDetail (1:N)
Refund.hasMany(RefundDetail, { foreignKey: "refund_id", as: "details" });
RefundDetail.belongsTo(Refund, { foreignKey: "refund_id", as: "refund" });

// RefundDetail - SaleItemDetail (N:1) - link to original sale detail
RefundDetail.belongsTo(SaleItemDetail, { foreignKey: "sale_item_detail_id", as: "saleDetail" });
SaleItemDetail.hasMany(RefundDetail, { foreignKey: "sale_item_detail_id", as: "refunds" });

// RefundDetail - ItemProduct
RefundDetail.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
ItemProduct.hasMany(RefundDetail, { foreignKey: "item_product_id", as: "refundDetails" });

// RefundDetail - ItemPackType
RefundDetail.belongsTo(ItemPackType, { foreignKey: "item_pack_type_id", as: "packType" });
ItemPackType.hasMany(RefundDetail, { foreignKey: "item_pack_type_id", as: "refundDetails" });

// RefundDetail - Warehouse
RefundDetail.belongsTo(Warehouse, { foreignKey: "warehouse_id", as: "warehouse" });
Warehouse.hasMany(RefundDetail, { foreignKey: "warehouse_id", as: "refundDetails" });

// Refund - Employee associations
Refund.belongsTo(Employee, { foreignKey: "created_by", as: "creator" });
Refund.belongsTo(Employee, { foreignKey: "approved_by", as: "approver" });
Refund.belongsTo(Employee, { foreignKey: "cancelled_by", as: "canceller" });
Employee.hasMany(Refund, { foreignKey: "created_by", as: "createdRefunds" });
Employee.hasMany(Refund, { foreignKey: "approved_by", as: "approvedRefunds" });

// Refund - CashFloat
Refund.belongsTo(CashFloat, { foreignKey: "float_id", as: "cashFloat" });
CashFloat.hasMany(Refund, { foreignKey: "float_id", as: "refunds" });

// CashFloat - Employee
Employee.hasMany(CashFloat, { foreignKey: "employee_id", as: "cashFloats" });
CashFloat.belongsTo(Employee, { foreignKey: "employee_id", as: "employee" });

// CashFloat - SaleItem (float_id)
CashFloat.hasMany(SaleItem, { foreignKey: "float_id", as: "sales" });
SaleItem.belongsTo(CashFloat, { foreignKey: "float_id", as: "cashFloat" });

// CashFloat Level 3 Associations
CashFloat.hasMany(CashCount, { foreignKey: "float_id", as: "counts" });
CashCount.belongsTo(CashFloat, { foreignKey: "float_id", as: "cashFloat" });
CashDenomination.hasMany(CashCount, { foreignKey: "denomination_id", as: "counts" });
CashCount.belongsTo(CashDenomination, { foreignKey: "denomination_id", as: "denomination" });

CashFloat.hasMany(CashTransaction, { foreignKey: "float_id", as: "transactions" });
CashTransaction.belongsTo(CashFloat, { foreignKey: "float_id", as: "cashFloat" });
CashTransaction.belongsTo(Employee, { foreignKey: "performed_by", as: "performer" });

CashFloat.hasMany(TopupRequest, { foreignKey: "float_id", as: "topupRequests" });
TopupRequest.belongsTo(CashFloat, { foreignKey: "float_id", as: "cashFloat" });
TopupRequest.belongsTo(Employee, { foreignKey: "requested_by", as: "requester" });
TopupRequest.belongsTo(Employee, { foreignKey: "approved_by", as: "approver" });

CashFloat.hasMany(CashDrop, { foreignKey: "float_id", as: "drops" });
CashDrop.belongsTo(CashFloat, { foreignKey: "float_id", as: "cashFloat" });
CashDrop.belongsTo(Employee, { foreignKey: "performed_by", as: "performer" });

CashFloat.hasMany(CashAlertLog, { foreignKey: "float_id", as: "alertLogs" });
CashAlertLog.belongsTo(CashFloat, { foreignKey: "float_id", as: "cashFloat" });

// ==========================================================
// 💲 Pricing & Promotion Associations
// ==========================================================

// Customer Group ↔ Customer
CustomerGroup.hasMany(Customer, { foreignKey: "group_id", as: "groupCustomers" });
Customer.belongsTo(CustomerGroup, { foreignKey: "group_id", as: "group" });

// Customer Group Price
CustomerGroupPrice.belongsTo(CustomerGroup, { foreignKey: "group_id", as: "group" });
CustomerGroupPrice.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
ItemProduct.hasMany(CustomerGroupPrice, { foreignKey: "item_product_id", as: "groupPrices" });

// Quantity Price
QuantityPrice.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
ItemProduct.hasMany(QuantityPrice, { foreignKey: "item_product_id", as: "quantityPrices" });

// Promotion ↔ Items
Promotion.hasMany(PromotionItem, { foreignKey: "promo_id", as: "items" });
PromotionItem.belongsTo(Promotion, { foreignKey: "promo_id", as: "promotion" });
PromotionItem.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
PromotionItem.belongsTo(ItemProductCategory, { foreignKey: "item_product_category_id", as: "category" });

// Price History
PriceHistory.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
ItemProduct.hasMany(PriceHistory, { foreignKey: "item_product_id", as: "priceHistory" });

// Expiry Action Log
ExpiryActionLog.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
ExpiryActionLog.belongsTo(Employee, { foreignKey: "performed_by", as: "performer" });

// ==========================================================
// 🔔 Stock Alert Config Associations
// ==========================================================
StockAlertConfig.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product", constraints: false });
StockAlertConfig.belongsTo(Warehouse,   { foreignKey: "warehouse_id",    as: "warehouse", constraints: false });

// ==========================================================
// 📊 Stock Take Associations
// ==========================================================
StockTake.belongsTo(Warehouse, { foreignKey: "warehouse_id", as: "warehouse" });
StockTake.belongsTo(Branch,    { foreignKey: "branch_id",    as: "branch" });
StockTake.belongsTo(Employee,  { foreignKey: "created_by",   as: "creator" });
StockTake.belongsTo(Employee,  { foreignKey: "completed_by", as: "completer" });
StockTake.belongsTo(Employee,  { foreignKey: "adjusted_by",  as: "adjuster" });
StockTake.hasMany(StockTakeDetail, { foreignKey: "stock_take_id", as: "details" });
StockTakeDetail.belongsTo(StockTake,   { foreignKey: "stock_take_id",   as: "stockTake" });
StockTakeDetail.belongsTo(ItemProduct, { foreignKey: "item_product_id", as: "product" });
StockTakeDetail.belongsTo(Employee,    { foreignKey: "counted_by",      as: "counter" });

// ==========================================================
// Export all models
// ==========================================================
const db = {
  sequelize,
  // Auth
  Role,
  Position,
  Depart,
  Employee,
  Customer,
  HeaderTitle,
  SubHeader,
  PageTitle,
  RoleUsePage,
  PermissionAction,
  UserPermissionOverride,
  VatType,
  Settings,
  MembershipTier,
  PointsTransaction,
  // Location
  Province,
  District,
  Village,
  Branch,
  // Master
  ActiveStatus,
  // Product
  ItemProductCategory,
  ItemPackType,
  ItemSaleType,
  ItemProduct,
  ProductsSalePrice,
  // Warehouse
  WarehouseType,
  Warehouse,
  WarehouseStock,
  WarehouseControl,
  MovementType,
  StockMovement,
  // Supplier
  Supplier,
  SupplierProduct,
  SupplierProductCost,
  // Purchase
  Purchase,
  PurchaseDetail,
  PurchaseItemCart,
  PurchaseItemPart,
  // Request
  RequestType,
  RequestStatus,
  Request,
  RequestDetail,
  RequestItemCart,
  // Sale & Payment
  PaymentStatus,
  PaymentType,
  SaleItem,
  SaleItemDetail,
  // Refund System
  Refund,
  RefundDetail,
  // Cash Float & Activity
  CashFloat,
  CashDenomination,
  CashCount,
  CashTransaction,
  TopupRequest,
  CashDrop,
  CashAlertConfig,
  CashAlertLog,
  ActivityLog,
  // Management System
  StockTake,
  StockTakeDetail,
  StockAlertConfig,
  PurchaseReceipt,
  PurchaseReceiptDetail,
  PurchasePayment,
  PurchaseStatusLog,
  // Pricing & Promotions
  CustomerGroup,
  CustomerGroupPrice,
  QuantityPrice,
  Promotion,
  PromotionItem,
  ExpiryDiscountRule,
  PriceHistory,
  ExpiryActionLog,
};

// ✅ Named exports — ໃຫ້ import ແບບ { Model } ໄດ້
export {
  sequelize,
  // Auth
  Role,
  Position,
  Depart,
  Employee,
  Customer,
  HeaderTitle,
  SubHeader,
  PageTitle,
  RoleUsePage,
  PermissionAction,
  UserPermissionOverride,
  VatType,
  Settings,
  MembershipTier,
  PointsTransaction,
  // Location
  Province,
  District,
  Village,
  Branch,
  // Master
  ActiveStatus,
  // Product
  ItemProductCategory,
  ItemPackType,
  ItemSaleType,
  ItemProduct,
  ProductsSalePrice,
  // Warehouse
  WarehouseType,
  Warehouse,
  WarehouseStock,
  WarehouseControl,
  MovementType,
  StockMovement,
  // Supplier
  Supplier,
  SupplierProduct,
  SupplierProductCost,
  // Purchase
  Purchase,
  PurchaseDetail,
  PurchaseItemCart,
  PurchaseItemPart,
  PurchaseReceipt,
  PurchaseReceiptDetail,
  PurchasePayment,
  PurchaseStatusLog,
  // Request
  RequestType,
  RequestStatus,
  Request,
  RequestDetail,
  RequestItemCart,
  // Sale & Payment
  PaymentStatus,
  PaymentType,
  SaleItem,
  SaleItemDetail,
  // Refund System
  Refund,
  RefundDetail,
  // Cash Float & Activity
  CashFloat,
  CashDenomination,
  CashCount,
  CashTransaction,
  TopupRequest,
  CashDrop,
  CashAlertConfig,
  CashAlertLog,
  ActivityLog,
  // Management System
  StockTake,
  StockTakeDetail,
  StockAlertConfig,
  // Pricing & Promotions
  CustomerGroup,
  CustomerGroupPrice,
  QuantityPrice,
  Promotion,
  PromotionItem,
  ExpiryDiscountRule,
  PriceHistory,
  ExpiryActionLog,
};

export default db;
