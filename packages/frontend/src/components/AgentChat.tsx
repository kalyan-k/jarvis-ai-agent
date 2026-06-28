import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Send,
  Bot,
  User as UserIcon,
  Sparkles,
  Mic,
  ImagePlus,
  History,
  Plus,
  Trash2,
  MessageSquareDashed,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store';
import ReactMarkdown from 'react-markdown';
import clsx from 'clsx';
import { streamChat } from '@/lib/api';
import { useConversations } from '@/hooks/useConversations';
import Skeleton from '@/components/ui/Skeleton';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

const SUGGESTED_PROMPTS = [
  'Summarize my unread emails',
  'What meetings do I have today?',
  'Find a free slot for a 30-min meeting tomorrow',
  'Search my Google Drive for recent documents',
];

const ThinkingDots: React.FC = () => (
  <span className="inline-flex gap-1 ml-1.5 align-middle">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="w-1 h-1 rounded-full bg-muted"
        animate={{ opacity: [0.25, 0.8, 0.25] }}
        transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.18, ease: 'easeInOut' }}
      />
    ))}
  </span>
);

const AgentChat: React.FC = () => {
  const { isAuthenticated, token } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { conversations, loading: historyLoading, refresh, loadMessages, deleteConversation } =
    useConversations(isAuthenticated);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || !isAuthenticated || !token) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    const assistantMessageId = (Date.now() + 1).toString();
    setMessages((prev) => [
      ...prev,
      { id: assistantMessageId, role: 'assistant', content: '', isStreaming: true },
    ]);

    try {
      const response = await streamChat(text, token, conversationId);
      if (!response.ok) throw new Error('Network response was not ok');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) return;

      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const dataStr = line.slice(6).trim();
          if (!dataStr) continue;

          try {
            const data = JSON.parse(dataStr);

            if (data.conversationId) {
              setConversationId(data.conversationId);
            }

            if (data.type === 'text' && data.content) {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessageId
                    ? { ...msg, content: msg.content + data.content }
                    : msg,
                ),
              );
            } else if (data.type === 'tool_call' && data.toolCall) {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessageId
                    ? {
                        ...msg,
                        content:
                          msg.content +
                          `\n\n> 🔧 **Using tool:** \`${data.toolCall.name}\`...\n\n`,
                      }
                    : msg,
                ),
              );
            } else if (data.type === 'done') {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessageId ? { ...msg, isStreaming: false } : msg,
                ),
              );
              setIsTyping(false);
              refresh();
            } else if (data.type === 'error') {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessageId
                    ? {
                        ...msg,
                        content: msg.content || `Error: ${data.error}`,
                        isStreaming: false,
                      }
                    : msg,
                ),
              );
              setIsTyping(false);
            }
          } catch {
            // skip malformed chunks
          }
        }
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId ? { ...msg, isStreaming: false } : msg,
        ),
      );
      setIsTyping(false);
      refresh();
    } catch (error) {
      console.error('Chat error:', error);
      setIsTyping(false);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? {
                ...msg,
                content: 'An error occurred while processing your request.',
                isStreaming: false,
              }
            : msg,
        ),
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const startNewChat = () => {
    setConversationId(undefined);
    setMessages([]);
    setShowHistory(false);
  };

  const selectConversation = async (id: string) => {
    const msgs = await loadMessages(id);
    setConversationId(id);
    setMessages(
      msgs.map((m) => ({
        id: m.id,
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    );
    setShowHistory(false);
  };

  return (
    <div className="flex h-full min-h-[520px] glass rounded-xl overflow-hidden shadow-sm">
      <AnimatePresence>
        {showHistory && isAuthenticated && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 240, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="border-r border-border bg-bg-secondary overflow-hidden shrink-0"
          >
            <div className="w-[240px] p-3 h-full flex flex-col">
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="section-label">History</span>
                <button
                  type="button"
                  onClick={startNewChat}
                  className="btn-ghost p-1.5"
                  aria-label="New conversation"
                  title="New conversation"
                >
                  <Plus size={15} strokeWidth={1.75} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-0.5">
                {historyLoading ? (
                  <div className="space-y-2 px-1">
                    <Skeleton className="h-8 rounded-lg" />
                    <Skeleton className="h-8 rounded-lg" />
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="empty-state py-6">
                    <MessageSquareDashed size={18} className="text-muted-subtle mb-2" strokeWidth={1.75} />
                    <p className="text-2xs text-muted">No conversations yet</p>
                  </div>
                ) : (
                  conversations.map((conv) => (
                    <div
                      key={conv.id}
                      className={clsx(
                        'group flex items-center rounded-lg text-[13px]',
                        conversationId === conv.id
                          ? 'bg-primary-muted border border-primary/15'
                          : 'hover:bg-card-hover border border-transparent',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => selectConversation(conv.id)}
                        className="flex-1 text-left px-2.5 py-2 truncate text-foreground-secondary"
                      >
                        {conv.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteConversation(conv.id)}
                        className="p-2 opacity-0 group-hover:opacity-100 text-muted hover:text-danger transition-all duration-150"
                        aria-label="Delete conversation"
                      >
                        <Trash2 size={13} strokeWidth={1.75} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <div className="h-14 px-4 sm:px-5 border-b border-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="icon-box">
              <Bot size={16} strokeWidth={1.75} className="text-primary" />
            </div>
            <div>
              <h2 className="text-[13px] font-semibold text-foreground tracking-tight">
                JARVIS Assistant
              </h2>
              <p className="text-2xs text-muted">Gemini · ReAct Agent</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                className={clsx(
                  'btn-ghost p-2',
                  showHistory && 'bg-primary-muted text-primary',
                )}
                aria-label="Toggle conversation history"
                title="Conversation history"
              >
                <History size={16} strokeWidth={1.75} />
              </button>
            )}
            <div className="flex items-center gap-1.5 pl-2 border-l border-border">
              <span
                className={clsx(
                  'status-dot',
                  isAuthenticated ? 'status-dot-online' : 'status-dot-offline',
                )}
              />
              <span className="text-2xs text-muted hidden sm:inline">
                {isAuthenticated ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-5 space-y-4 custom-scrollbar">
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              className="flex flex-col items-center justify-center h-full text-center px-4 py-8"
            >
              <div className="icon-box w-12 h-12 rounded-xl mb-5">
                <Sparkles size={20} strokeWidth={1.75} className="text-primary" />
              </div>
              <h3 className="text-base font-semibold tracking-tight text-foreground mb-1.5">
                Good day. I am JARVIS.
              </h3>
              <p className="text-[13px] text-muted mb-8 max-w-xs leading-relaxed">
                {isAuthenticated
                  ? 'How may I assist you today?'
                  : 'Connect your Google account to unlock the full experience.'}
              </p>
              {isAuthenticated && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
                  {SUGGESTED_PROMPTS.map((prompt, i) => (
                    <motion.button
                      key={prompt}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 + i * 0.04, duration: 0.3 }}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="prompt-chip"
                    >
                      {prompt}
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                className={clsx('flex items-end gap-2.5', msg.role === 'user' && 'flex-row-reverse')}
              >
                <div
                  className={clsx(
                    'icon-box icon-box-sm rounded-full',
                    msg.role === 'user' && 'bg-primary-muted border-primary/15',
                  )}
                >
                  {msg.role === 'user' ? (
                    <UserIcon size={12} strokeWidth={1.75} />
                  ) : (
                    <Bot size={12} strokeWidth={1.75} className="text-primary" />
                  )}
                </div>
                <div
                  className={clsx(
                    'chat-bubble max-w-[85%]',
                    msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-assistant',
                  )}
                >
                  <div className="prose-jarvis">
                    <ReactMarkdown>{msg.content || (msg.isStreaming ? ' ' : '')}</ReactMarkdown>
                  </div>
                  {msg.isStreaming && !msg.content && <ThinkingDots />}
                  {msg.isStreaming && msg.content && (
                    <span className="inline-block w-px h-3.5 ml-0.5 bg-primary/70 animate-pulse align-middle" />
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && messages[messages.length - 1]?.content === '' && (
            <div className="flex items-center gap-2 text-2xs text-muted pl-10">
              <span>Thinking</span>
              <ThinkingDots />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 sm:p-4 border-t border-border bg-bg-secondary/50 shrink-0">
          <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
            <button
              type="button"
              disabled
              className="btn-ghost p-2 opacity-30 cursor-not-allowed hidden sm:flex"
              aria-label="Upload image (coming soon)"
              title="Image upload — coming soon"
            >
              <ImagePlus size={17} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              disabled
              className="btn-ghost p-2 opacity-30 cursor-not-allowed hidden sm:flex"
              aria-label="Voice input (coming soon)"
              title="Voice input — coming soon"
            >
              <Mic size={17} strokeWidth={1.75} />
            </button>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!isAuthenticated || isTyping}
              placeholder={isAuthenticated ? 'Message JARVIS...' : 'Connect Google to chat'}
              className="input-field flex-1"
              aria-label="Chat message"
            />
            <button
              type="submit"
              disabled={!isAuthenticated || isTyping || !input.trim()}
              className="btn-primary p-2.5 rounded-lg disabled:opacity-30"
              aria-label="Send message"
            >
              <Send size={16} strokeWidth={1.75} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AgentChat;
