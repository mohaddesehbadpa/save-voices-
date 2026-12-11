// Usage: npx tsx scripts/generate-env.ts "a-long-demo-staff-password"
// Prints SESSION_SECRET and STAFF_USERS_JSON to paste into Netlify
// (Site configuration -> Environment variables).
import crypto from "node:crypto";
import { hashPassword, SAMPLE_STAFF_USERS } from "../server/store.ts";

const pw = process.argv[2];
if (!pw || pw.length < 12) {
  console.error("Give a staff password of at least 12 characters.");
  process.exit(1);
}

const staff = SAMPLE_STAFF_USERS.map((u) => ({
  id: u.id,
  name: u.name,
  role: u.role,
  email: u.email,
  organizationId: u.organizationId,
  passwordHash: hashPassword(pw),
}));

console.log("SESSION_SECRET=" + crypto.randomBytes(32).toString("hex"));
console.log("STAFF_USERS_JSON=" + JSON.stringify(staff));
console.log("\nStaff logins (all use the password you gave):");
for (const u of staff) console.log(`  ${u.email}  (${u.organizationId})`);
