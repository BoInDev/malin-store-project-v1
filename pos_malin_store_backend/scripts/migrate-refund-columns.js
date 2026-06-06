import sequelize from "../src/config/db.config.js";

const checkColumnExists = async (columnName) => {
  const result = await sequelize.query(
    `SELECT COUNT(*) as count FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_sale_item' AND COLUMN_NAME='${columnName}'`,
    { type: sequelize.QueryTypes.SELECT }
  );
  return result[0].count > 0;
};

const migrateRefundColumns = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully");

    console.log("🔄 Adding refund columns to tb_sale_item...");

    const columns = [
      { name: 'cancel_reason', sql: 'ALTER TABLE `tb_sale_item` ADD COLUMN `cancel_reason` TEXT DEFAULT NULL' },
      { name: 'refund_status', sql: 'ALTER TABLE `tb_sale_item` ADD COLUMN `refund_status` VARCHAR(20) DEFAULT NULL' },
      { name: 'cancel_previous_status', sql: 'ALTER TABLE `tb_sale_item` ADD COLUMN `cancel_previous_status` INT DEFAULT NULL' },
      { name: 'refund_bank_name', sql: 'ALTER TABLE `tb_sale_item` ADD COLUMN `refund_bank_name` VARCHAR(100) DEFAULT NULL' },
      { name: 'refund_account_number', sql: 'ALTER TABLE `tb_sale_item` ADD COLUMN `refund_account_number` VARCHAR(50) DEFAULT NULL' },
      { name: 'refund_account_name', sql: 'ALTER TABLE `tb_sale_item` ADD COLUMN `refund_account_name` VARCHAR(150) DEFAULT NULL' },
      { name: 'total_refunded', sql: 'ALTER TABLE `tb_sale_item` ADD COLUMN `total_refunded` DECIMAL(15,2) DEFAULT 0.00' }
    ];

    for (const column of columns) {
      const exists = await checkColumnExists(column.name);
      if (!exists) {
        console.log(`  📝 Adding column: ${column.name}`);
        await sequelize.query(column.sql);
      } else {
        console.log(`  ✅ Column already exists: ${column.name}`);
      }
    }

    console.log("✅ Refund columns migration completed!");
    console.log("🎯 Sales data should now load without errors!");

    process.exit(0);
  } catch (error) {
    console.error("❌ Migration failed:", error.message);
    process.exit(1);
  }
};

migrateRefundColumns();