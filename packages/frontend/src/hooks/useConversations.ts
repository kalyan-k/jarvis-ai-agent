import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
}

export function useConversations(isAuthenticated: boolean) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await apiFetch('/ai/conversations');
      if (res.success) setConversations(res.data ?? []);
    } catch (e) {
      console.error('Failed to load conversations', e);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const loadMessages = useCallback(async (id: string): Promise<ChatMessage[]> => {
    const res = await apiFetch(`/ai/conversations/${id}/messages`);
    if (res.success) {
      return (res.data ?? []).filter(
        (m: ChatMessage) => m.role === 'user' || m.role === 'assistant',
      );
    }
    return [];
  }, []);

  const deleteConversation = useCallback(async (id: string) => {
    await apiFetch(`/ai/conversations/${id}`, { method: 'DELETE' });
    setConversations((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return { conversations, loading, refresh, loadMessages, deleteConversation };
}
