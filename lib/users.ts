import db from './db';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

export interface User {
  id: string;
  username: string;
  password: string;
  created_at: string;
  updated_at: string;
}

export interface OracleProfile {
  id: string;
  user_id: string;
  oracle_username: string;
  oracle_password: string;
  oracle_host?: string;
  oracle_port?: number;
  oracle_sid?: string;
  created_at: string;
  updated_at: string;
}

export interface ActionLog {
  id: string;
  user_id: string;
  action: string;
  details?: string;
  ip_address?: string;
  user_agent?: string;
  timestamp: string;
}

// Generate a unique ID
function generateId(): string {
  return randomBytes(16).toString('hex');
}

// User management functions
export async function createUser(username: string, password: string): Promise<User> {
  const hashedPassword = await bcrypt.hash(password, 10);
  const id = generateId();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO users (id, username, password, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  stmt.run(id, username, hashedPassword, now, now);

  return {
    id,
    username,
    password: hashedPassword,
    created_at: now,
    updated_at: now,
  };
}

export function getUserByUsername(username: string): User | undefined {
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  return stmt.get(username) as User | undefined;
}

export function getUserById(id: string): User | undefined {
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
  return stmt.get(id) as User | undefined;
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword);
}

// Oracle Profile management
export function createOracleProfile(
  userId: string,
  oracleUsername: string,
  oraclePassword: string,
  oracleHost?: string,
  oraclePort?: number,
  oracleSid?: string
): OracleProfile {
  const id = generateId();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO oracle_profiles (id, user_id, oracle_username, oracle_password, oracle_host, oracle_port, oracle_sid, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(id, userId, oracleUsername, oraclePassword, oracleHost || null, oraclePort || null, oracleSid || null, now, now);

  return {
    id,
    user_id: userId,
    oracle_username: oracleUsername,
    oracle_password: oraclePassword,
    oracle_host: oracleHost,
    oracle_port: oraclePort,
    oracle_sid: oracleSid,
    created_at: now,
    updated_at: now,
  };
}

export function getOracleProfileByUserId(userId: string): OracleProfile | undefined {
  const stmt = db.prepare('SELECT * FROM oracle_profiles WHERE user_id = ?');
  return stmt.get(userId) as OracleProfile | undefined;
}

export function updateOracleProfile(
  userId: string,
  updates: Partial<Omit<OracleProfile, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
): void {
  const now = new Date().toISOString();
  const fields: string[] = [];
  const values: any[] = [];

  Object.entries(updates).forEach(([key, value]) => {
    fields.push(`${key} = ?`);
    values.push(value);
  });

  fields.push('updated_at = ?');
  values.push(now, userId);

  const stmt = db.prepare(`
    UPDATE oracle_profiles
    SET ${fields.join(', ')}
    WHERE user_id = ?
  `);

  stmt.run(...values);
}

// Action Log management
export function logAction(
  userId: string,
  action: string,
  details?: string,
  ipAddress?: string,
  userAgent?: string
): ActionLog {
  const id = generateId();
  const timestamp = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO action_logs (id, user_id, action, details, ip_address, user_agent, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(id, userId, action, details || null, ipAddress || null, userAgent || null, timestamp);

  return {
    id,
    user_id: userId,
    action,
    details,
    ip_address: ipAddress,
    user_agent: userAgent,
    timestamp,
  };
}

export function getUserActionLogs(userId: string, limit: number = 100): ActionLog[] {
  const stmt = db.prepare(`
    SELECT * FROM action_logs
    WHERE user_id = ?
    ORDER BY timestamp DESC
    LIMIT ?
  `);

  return stmt.all(userId, limit) as ActionLog[];
}

export function getAllUsers(): User[] {
  const stmt = db.prepare('SELECT * FROM users ORDER BY created_at DESC');
  return stmt.all() as User[];
}
