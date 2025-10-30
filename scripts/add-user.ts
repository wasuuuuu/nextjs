/**
 * Script to manually add users to the database
 *
 * Usage:
 *   npm run add-user
 *
 * This script will prompt for username and password,
 * and optionally Oracle database credentials.
 */

import { createUser, createOracleProfile, getUserByUsername } from '../lib/users';
import { encryptPassword } from '../lib/encryption';
import * as readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
}

async function main() {
  console.log('=== Add New User ===\n');

  // Get username
  const username = await question('Enter username: ');
  if (!username) {
    console.error('Username is required');
    process.exit(1);
  }

  // Check if user already exists
  const existingUser = getUserByUsername(username);
  if (existingUser) {
    console.error(`User '${username}' already exists`);
    process.exit(1);
  }

  // Get password
  const password = await question('Enter password: ');
  if (!password) {
    console.error('Password is required');
    process.exit(1);
  }

  // Create user
  console.log('\nCreating user...');
  const user = await createUser(username, password);
  console.log(`✓ User created successfully (ID: ${user.id})`);

  // Ask if they want to add Oracle profile
  const addOracle = await question('\nAdd Oracle database profile? (y/n): ');

  if (addOracle.toLowerCase() === 'y') {
    console.log('\n=== Oracle Profile ===\n');

    const oracleUsername = await question('Oracle username: ');
    const oraclePassword = await question('Oracle password: ');
    const oracleHost = await question('Oracle host (optional): ');
    const oraclePortStr = await question('Oracle port (optional): ');
    const oracleSid = await question('Oracle SID (optional): ');

    if (!oracleUsername || !oraclePassword) {
      console.error('Oracle username and password are required');
    } else {
      const oraclePort = oraclePortStr ? parseInt(oraclePortStr) : undefined;
      const encryptedOraclePassword = encryptPassword(oraclePassword);

      createOracleProfile(
        user.id,
        oracleUsername,
        encryptedOraclePassword,
        oracleHost || undefined,
        oraclePort,
        oracleSid || undefined
      );

      console.log('✓ Oracle profile created successfully');
    }
  }

  console.log('\n=== Summary ===');
  console.log(`Username: ${username}`);
  console.log(`User ID: ${user.id}`);
  console.log('\nUser can now log in at http://localhost:3000/login');

  rl.close();
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
