// scripts/verify-password.js
import bcrypt from "bcryptjs";

const password = process.argv[2];
const hash = process.argv[3];

if (!password || !hash) {
  console.error("❌ Usage: node scripts/verify-password.js <password> <hash>");
  process.exit(1);
}

const isMatch = await bcrypt.compare(password, hash);
console.log(isMatch ? "✅ ຖືກຕ້ອງ" : "❌ ບໍ່ຖືກຕ້ອງ");