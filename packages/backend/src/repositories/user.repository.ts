import { randomUUID } from 'crypto';
import { getDatabase } from '../db/database.js';
import { oneRow } from '../db/query.js';
import type { User } from '../types/index.js';

interface DbUser {
  id: string;
  email: string;
  name: string;
  picture: string | null;
  google_id: string;
  created_at: string;
  updated_at: string;
}

function mapUser(row: DbUser): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    picture: row.picture ?? undefined,
    googleId: row.google_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const userRepository = {
  findById(id: string): User | null {
    const db = getDatabase();
    const row = oneRow<DbUser>(db.prepare('SELECT * FROM users WHERE id = ?'), id);
    return row ? mapUser(row) : null;
  },

  findByEmail(email: string): User | null {
    const db = getDatabase();
    const row = oneRow<DbUser>(db.prepare('SELECT * FROM users WHERE email = ?'), email);
    return row ? mapUser(row) : null;
  },

  findByGoogleId(googleId: string): User | null {
    const db = getDatabase();
    const row = oneRow<DbUser>(
      db.prepare('SELECT * FROM users WHERE google_id = ?'),
      googleId,
    );
    return row ? mapUser(row) : null;
  },

  upsert(data: { email: string; name: string; picture?: string; googleId: string }): User {
    const db = getDatabase();
    const existing = userRepository.findByGoogleId(data.googleId);

    if (existing) {
      db.prepare(
        `UPDATE users SET email = ?, name = ?, picture = ?, updated_at = datetime('now') WHERE id = ?`,
      ).run(data.email, data.name, data.picture ?? null, existing.id);
      return userRepository.findById(existing.id)!;
    }

    const id = randomUUID();
    db.prepare(
      `INSERT INTO users (id, email, name, picture, google_id) VALUES (?, ?, ?, ?, ?)`,
    ).run(id, data.email, data.name, data.picture ?? null, data.googleId);

    return userRepository.findById(id)!;
  },
};
