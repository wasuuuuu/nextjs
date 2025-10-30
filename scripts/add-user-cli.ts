/**
 * Script to manually add users to the database via command line arguments
 *
 * Usage:
 *   npm run add-user-cli -- <username> <password> [oracle_username] [oracle_password] [oracle_host] [oracle_port] [oracle_sid]
 *
 * Example:
 *   npm run add-user-cli -- admin SecurePass123
 *   npm run add-user-cli -- admin SecurePass123 oracle_user oracle_pass localhost 1521 ORCL
 */

import { createUser, createOracleProfile, getUserByUsername } from '../lib/users';
import { encryptPassword } from '../lib/encryption';

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.error('Usage: npm run add-user-cli -- <username> <password> [oracle_username] [oracle_password] [oracle_host] [oracle_port] [oracle_sid]');
    console.error('\nExample:');
    console.error('  npm run add-user-cli -- admin SecurePass123');
    console.error('  npm run add-user-cli -- admin SecurePass123 oracle_user oracle_pass localhost 1521 ORCL');
    process.exit(1);
  }

  const [username, password, oracleUsername, oraclePassword, oracleHost, oraclePortStr, oracleSid] = args;

  // Check if user already exists
  const existingUser = getUserByUsername(username);
  if (existingUser) {
    console.error(`Error: User '${username}' already exists`);
    process.exit(1);
  }

  // Create user
  console.log(`Creating user '${username}'...`);
  const user = await createUser(username, password);
  console.log(`✓ User created successfully (ID: ${user.id})`);

  // Create Oracle profile if credentials provided
  if (oracleUsername && oraclePassword) {
    console.log('Creating Oracle profile...');
    const encryptedOraclePassword = encryptPassword(oraclePassword);
    const oraclePort = oraclePortStr ? parseInt(oraclePortStr) : undefined;

    createOracleProfile(
      user.id,
      oracleUsername,
      encryptedOraclePassword,
      oracleHost,
      oraclePort,
      oracleSid
    );

    console.log('✓ Oracle profile created successfully');
  }

  console.log('\n=== Summary ===');
  console.log(`Username: ${username}`);
  console.log(`User ID: ${user.id}`);
  if (oracleUsername) {
    console.log(`Oracle Username: ${oracleUsername}`);
  }
  console.log('\nUser can now log in at http://localhost:3000/login');
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
