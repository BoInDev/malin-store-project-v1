// ============================================
// ໃຊ້ສຳລັບ Generate Password Hash
// Run: node scripts/generate-password.js
// ============================================
import bcrypt from "bcryptjs";

const password = process.argv[2] || "123456";
const hash = await bcrypt.hash(password, 10);

console.log("\n📝 Password:", password);
console.log("🔐 Hash:", hash);
console.log("\nUse this SQL to update employee password:");
console.log(
  `UPDATE tb_employees SET password = '${hash}' WHERE phone_number = '020-12345678';\n`
);
