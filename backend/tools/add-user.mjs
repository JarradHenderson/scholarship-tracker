// Usage: node backend/tools/add-user.mjs <username> "<Display Name>" <student|admin> <password>
// Prints one JSON entry for the USERS environment variable.
import crypto from 'node:crypto';

const [username, name, role, password] = process.argv.slice(2);
if (!username || !name || !['student', 'admin'].includes(role) || !password) {
  console.error('Usage: node backend/tools/add-user.mjs <username> "<Display Name>" <student|admin> <password>');
  process.exit(1);
}
const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(password, salt, 32).toString('hex');
console.log(JSON.stringify({ username: username.toLowerCase(), name, role, hash: `scrypt$${salt}$${hash}` }));
