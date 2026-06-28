import { randomUUID } from 'crypto';
import { getDatabase } from '../db/database.js';
import { allRows, oneRow } from '../db/query.js';
import type { Conversation, Message, ToolCall, ToolResult } from '../types/index.js';

interface DbConversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

interface DbMessage {
  id: string;
  conversation_id: string;
  role: string;
  content: string;
  tool_calls: string | null;
  tool_results: string | null;
  metadata: string | null;
  created_at: string;
}

function mapConversation(row: DbConversation): Conversation {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMessage(row: DbMessage): Message {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    role: row.role as Message['role'],
    content: row.content,
    toolCalls: row.tool_calls ? (JSON.parse(row.tool_calls) as ToolCall[]) : undefined,
    toolResults: row.tool_results ? (JSON.parse(row.tool_results) as ToolResult[]) : undefined,
    metadata: row.metadata ? (JSON.parse(row.metadata) as Record<string, unknown>) : undefined,
    createdAt: row.created_at,
  };
}

export const conversationRepository = {
  // Conversations
  findAllByUserId(userId: string): Conversation[] {
    const db = getDatabase();
    const rows = allRows<DbConversation>(
      db.prepare(
        `SELECT * FROM conversations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 50`,
      ),
      userId,
    );
    return rows.map(mapConversation);
  },

  findById(id: string): Conversation | null {
    const db = getDatabase();
    const row = oneRow<DbConversation>(
      db.prepare('SELECT * FROM conversations WHERE id = ?'),
      id,
    );
    return row ? mapConversation(row) : null;
  },

  create(userId: string, title?: string): Conversation {
    const db = getDatabase();
    const id = randomUUID();
    db.prepare(
      `INSERT INTO conversations (id, user_id, title) VALUES (?, ?, ?)`,
    ).run(id, userId, title ?? 'New Conversation');
    return conversationRepository.findById(id)!;
  },

  updateTitle(id: string, title: string): void {
    const db = getDatabase();
    db.prepare(
      `UPDATE conversations SET title = ?, updated_at = datetime('now') WHERE id = ?`,
    ).run(title, id);
  },

  delete(id: string): void {
    const db = getDatabase();
    db.prepare('DELETE FROM conversations WHERE id = ?').run(id);
  },

  // Messages
  getMessages(conversationId: string, limit = 50): Message[] {
    const db = getDatabase();
    const rows = allRows<DbMessage>(
      db.prepare(
        `SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC LIMIT ?`,
      ),
      conversationId,
      limit,
    );
    return rows.map(mapMessage);
  },

  addMessage(data: {
    conversationId: string;
    role: Message['role'];
    content: string;
    toolCalls?: ToolCall[];
    toolResults?: ToolResult[];
    metadata?: Record<string, unknown>;
  }): Message {
    const db = getDatabase();
    const id = randomUUID();
    db.prepare(
      `INSERT INTO messages (id, conversation_id, role, content, tool_calls, tool_results, metadata)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      data.conversationId,
      data.role,
      data.content,
      data.toolCalls ? JSON.stringify(data.toolCalls) : null,
      data.toolResults ? JSON.stringify(data.toolResults) : null,
      data.metadata ? JSON.stringify(data.metadata) : null,
    );

    // Update conversation timestamp
    db.prepare(
      `UPDATE conversations SET updated_at = datetime('now') WHERE id = ?`,
    ).run(data.conversationId);

    const row = oneRow<DbMessage>(
      db.prepare('SELECT * FROM messages WHERE id = ?'),
      id,
    )!;
    return mapMessage(row);
  },
};
