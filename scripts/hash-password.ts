// Usage: npx tsx scripts/hash-password.ts "a-long-unique-password"
import { hashPassword } from "../server/store.ts";
const pw = process.argv[2];
if (!pw || pw.length < 12) {
  console.error("Give a password of at least 12 characters.");
  process.exit(1);
}
console.log(hashPassword(pw));
