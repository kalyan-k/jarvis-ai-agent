import { randomUUID } from 'crypto';
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';
import { getDatabase } from '../db/database.js';
import { oneRow } from '../db/query.js';
import { env } from '../config/env.js';
import type { TokenRecord } from '../types/index.js';

// Simple AES-256-GCM encryption for tokens at rest
const ALGORITHM = 'aes-256-gcm';
const key = scryptSync(env.ENCRYPTION_KEY, 'jarvis-salt', 32);

function encrypt(text: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decrypt(encryptedText: string): string {
  const [ivHex, authTagHex, encryptedHex] = encryptedText.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const encrypted = Buffer.from(encryptedHex, 'hex');
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  return decipher.update(encrypted) + decipher.final('utf8');
}

interface DbToken {
  id: string;
  user_id: string;
  access_token: string;
  refresh_token: string | null;
  expires_at: number;
  scope: string;
  created_at: string;
  updated_at: string;
}

function mapToken(row: DbToken): TokenRecord {
  return {
    id: row.id,
    userId: row.user_id,
    accessToken: decrypt(row.access_token),
    refreshToken: row.refresh_token ? decrypt(row.refresh_token) : '',
    expiresAt: row.expires_at,
    scope: row.scope,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const tokenRepository = {
  findByUserId(userId: string): TokenRecord | null {
    const db = getDatabase();
    const row = oneRow<DbToken>(
      db.prepare('SELECT * FROM tokens WHERE user_id = ?'),
      userId,
    );
    return row ? mapToken(row) : null;
  },

  upsert(data: {
    userId: string;
    accessToken: string;
    refreshToken?: string;
    expiresAt: number;
    scope: string;
  }): TokenRecord {
    const db = getDatabase();
    const existing = tokenRepository.findByUserId(data.userId);
    const encryptedAccess = encrypt(data.accessToken);
    const encryptedRefresh = data.refreshToken ? encrypt(data.refreshToken) : null;

    if (existing) {
      db.prepare(
        `UPDATE tokens SET access_token = ?, refresh_token = ?, expires_at = ?, scope = ?, updated_at = datetime('now') WHERE user_id = ?`,
      ).run(encryptedAccess, encryptedRefresh, data.expiresAt, data.scope, data.userId);
    } else {
      const id = randomUUID();
      db.prepare(
        `INSERT INTO tokens (id, user_id, access_token, refresh_token, expires_at, scope) VALUES (?, ?, ?, ?, ?, ?)`,
      ).run(id, data.userId, encryptedAccess, encryptedRefresh, data.expiresAt, data.scope);
    }

    return tokenRepository.findByUserId(data.userId)!;
  },

  deleteByUserId(userId: string): void {
    const db = getDatabase();
    db.prepare('DELETE FROM tokens WHERE user_id = ?').run(userId);
  },
};
