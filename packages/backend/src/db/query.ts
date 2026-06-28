import type { SQLInputValue, StatementSync } from 'node:sqlite';

/**
 * Typed wrappers for node:sqlite results.
 * SQLite returns Record<string, SQLOutputValue>; we map to our Db* row interfaces via unknown.
 */
export function allRows<T>(stmt: StatementSync, ...params: SQLInputValue[]): T[] {
  return stmt.all(...params) as unknown as T[];
}

export function oneRow<T>(stmt: StatementSync, ...params: SQLInputValue[]): T | undefined {
  const row = stmt.get(...params);
  return row !== undefined ? (row as unknown as T) : undefined;
}
