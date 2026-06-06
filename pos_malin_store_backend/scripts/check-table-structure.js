import sequelize from "../src/config/db.config.js";

const checkTableStructure = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully");

    console.log("🔍 Checking tb_sale_item table structure...");

    const columns = await sequelize.query(
      `DESCRIBE tb_sale_item`,
      { type: sequelize.QueryTypes.SELECT }
    );

    console.log("\n📊 Table columns:");
    console.log("================");
    columns.forEach((col) => {
      console.log(`${col.Field.padEnd(25)} | ${col.Type.padEnd(20)} | ${col.Null} | ${col.Key} | ${col.Default}`);
    });

    const refundColumns = columns.filter(col =>
      col.Field.includes('refund') ||
      col.Field.includes('cancel') ||
      col.Field === 'total_refunded'
    );

    console.log("\n🔍 Refund-related columns found:");
    console.log("=================================");
    if (refundColumns.length === 0) {
      console.log("❌ No refund columns found!");
    } else {
      refundColumns.forEach((col) => {
        console.log(`✅ ${col.Field.padEnd(25)} | ${col.Type}`);
      });
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

checkTableStructure();