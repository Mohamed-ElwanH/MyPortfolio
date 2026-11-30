// Prints a scrypt hash "<salt hex>:<hash hex>" to paste into ADMIN_PASSWORD_HASH.
// Usage: npm run hash-password  (or: node scripts/hash-password.js)
const crypto = require('crypto');
const readline = require('readline');

const SALT_BYTES = 16;
const KEY_LENGTH = 64;

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

rl.question('Password to hash: ', (password) => {
  rl.close();
  if (!password) {
    console.error('No password entered.');
    process.exit(1);
  }
  const salt = crypto.randomBytes(SALT_BYTES);
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH);
  console.log(`\nSet ADMIN_PASSWORD_HASH to:\n${salt.toString('hex')}:${hash.toString('hex')}`);
});
