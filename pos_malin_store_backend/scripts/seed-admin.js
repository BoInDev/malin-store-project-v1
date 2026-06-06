import bcrypt from "bcryptjs";
import sequelize from "../src/config/db.config.js";
import db from "../src/models/index.js";

const seedAdmin = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully");

    // Check if admin already exists
    const adminExists = await db.Employee.findOne({
      where: { phone_number: "020-12345678" }
    });

    if (adminExists) {
      console.log("❌ Admin user already exists");
      process.exit(0);
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash("admin123", 10);

    // Create default admin user
    const admin = await db.Employee.create({
      first_name: "Admin",
      last_name: "System",
      phone_number: "020-12345678",
      password: hashedPassword,
      role_id: 1, // Admin role
      depart_id: 1, // ບໍລິຫານ department
      position_id: 1, // ຜູ້ຈັດການໃຫຍ່ position
      warehouse_id: 1, // Default warehouse
      status: 1 // Active
    });

    console.log("✅ Default admin user created successfully!");
    console.log("📱 Phone: 020-12345678");
    console.log("🔑 Password: admin123");
    console.log("👤 Role: Admin");
    console.log("\n🎯 You can now log in to the admin panel!");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating admin user:", error.message);
    process.exit(1);
  }
};

seedAdmin();