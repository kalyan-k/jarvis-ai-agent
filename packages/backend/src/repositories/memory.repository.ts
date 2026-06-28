import { randomUUID } from 'crypto';
import { getDatabase } from '../db/database.js';
import { allRows, oneRow } from '../db/query.js';
import type { MemoryEntry } from '../types/index.js';

interface DbMemory {
  id: string;
  user_id: string;
  key: string;
  value: string;
  category: string;
  pinned: number;
  created_at: string;
  updated_at: string;
}

function mapMemory(row: DbMemory): MemoryEntry {
  return {
    id: row.id,
    userId: row.user_id,
    key: row.key,
    value: row.value,
    category: row.category as MemoryEntry['category'],
    pinned: row.pinned === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const memoryRepository = {
  findAll(userId: string): MemoryEntry[] {
    const db = getDatabase();
    const rows = allRows<DbMemory>(
      db.prepare(
        `SELECT * FROM memory WHERE user_id = ? ORDER BY pinned DESC, updated_at DESC`,
      ),
      userId,
    );
    return rows.map(mapMemory);
  },

  findByCategory(userId: string, category: MemoryEntry['category']): MemoryEntry[] {
    const db = getDatabase();
    const rows = allRows<DbMemory>(
      db.prepare(
        `SELECT * FROM memory WHERE user_id = ? AND category = ? ORDER BY updated_at DESC`,
      ),
      userId,
      category,
    );
    return rows.map(mapMemory);
  },

  findByKey(userId: string, key: string): MemoryEntry | null {
    const db = getDatabase();
    const row = oneRow<DbMemory>(
      db.prepare('SELECT * FROM memory WHERE user_id = ? AND key = ?'),
      userId,
      key,
    );
    return row ? mapMemory(row) : null;
  },

  search(userId: string, query: string): MemoryEntry[] {
    const db = getDatabase();
    const rows = allRows<DbMemory>(
      db.prepare(
        `SELECT * FROM memory WHERE user_id = ? AND (key LIKE ? OR value LIKE ?) ORDER BY updated_at DESC LIMIT 20`,
      ),
      userId,
      `%${query}%`,
      `%${query}%`,
    );
    return rows.map(mapMemory);
  },

  upsert(data: {
    userId: string;
    key: string;
    value: string;
    category?: MemoryEntry['category'];
    pinned?: boolean;
  }): MemoryEntry {
    const db = getDatabase();
    const existing = memoryRepository.findByKey(data.userId, data.key);

    if (existing) {
      db.prepare(
        `UPDATE memory SET value = ?, category = ?, pinned = ?, updated_at = datetime('now') WHERE id = ?`,
      ).run(
        data.value,
        data.category ?? existing.category,
        data.pinned !== undefined ? (data.pinned ? 1 : 0) : existing.pinned ? 1 : 0,
        existing.id,
      );
      return memoryRepository.findByKey(data.userId, data.key)!;
    }

    const id = randomUUID();
    db.prepare(
      `INSERT INTO memory (id, user_id, key, value, category, pinned) VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      data.userId,
      data.key,
      data.value,
      data.category ?? 'context',
      data.pinned ? 1 : 0,
    );
    return memoryRepository.findByKey(data.userId, data.key)!;
  },

  pin(id: string): void {
    const db = getDatabase();
    db.prepare(`UPDATE memory SET pinned = 1, updated_at = datetime('now') WHERE id = ?`).run(id);
  },

  unpin(id: string): void {
    const db = getDatabase();
    db.prepare(`UPDATE memory SET pinned = 0, updated_at = datetime('now') WHERE id = ?`).run(id);
  },

  delete(id: string): void {
    const db = getDatabase();
    db.prepare('DELETE FROM memory WHERE id = ?').run(id);
  },
};
