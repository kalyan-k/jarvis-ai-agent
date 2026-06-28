import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Send, Bot, User as UserIcon, Sparkles, Mic, ImagePlus, History, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store';
import ReactMarkdown from 'react-markdown';
import clsx from 'clsx';
import { streamChat } from '@/lib/api';
import { useConversations } from '@/hooks/useConversations';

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
  <span className="inline-flex gap-1 ml-1">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="w-1.5 h-1.5 rounded-full bg-primary"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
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
    <div className="flex h-full min-h-[500px] glass rounded-2xl overflow-hidden">
      {/* Conversation History Panel */}
      <AnimatePresence>
        {showHistory && isAuthenticated && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-r border-border bg-card/50 overflow-hidden shrink-0"
          >
            <div className="w-[260px] p-3 h-full flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-muted">History</h3>
                <button
                  type="button"
                  onClick={startNewChat}
                  className="btn-ghost p-1.5"
                  aria-label="New conversation"
                  title="New conversation"
                >
                  <Plus size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1">
                {historyLoading ? (
                  <div className="skeleton h-8" />
                ) : conversations.length === 0 ? (
                  <p className="text-xs text-muted p-2">No conversations yet</p>
                ) : (
                  conversations.map((conv) => (
                    <div
                      key={conv.id}
                      className={clsx(
                        'group flex items-center gap-1 rounded-lg text-xs',
                        conversationId === conv.id ? 'bg-primary-muted' : 'hover:bg-card',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => selectConversation(conv.id)}
                        className="flex-1 text-left p-2 truncate"
                      >
                        {conv.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteConversation(conv.id)}
                        className="p-1.5 opacity-0 group-hover:opacity-100 text-danger transition-opacity"
                        aria-label="Delete conversation"
                      >
                        <Trash2 size={12} />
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
      <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-card/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-muted flex items-center justify-center border border-primary/20">
            <Bot className="text-primary" size={22} />
          </div>
          <div>
            <h2 className="font-semibold tracking-wide">JARVIS Assistant</h2>
            <p className="text-xs text-muted">Powered by Gemini · ReAct Agent</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className={clsx('btn-ghost p-2', showHistory && 'bg-primary-muted text-primary')}
              aria-label="Toggle conversation history"
              title="Conversation history"
            >
              <History size={16} />
            </button>
          )}
          <span className="relative flex h-2.5 w-2.5">
            <span
              className={clsx(
                'animate-ping absolute inline-flex h-full w-full rounded-full opacity-75',
                isAuthenticated ? 'bg-accent' : 'bg-danger',
              )}
            />
            <span
              className={clsx(
                'relative inline-flex rounded-full h-2.5 w-2.5',
                isAuthenticated ? 'bg-accent' : 'bg-danger',
              )}
            />
          </span>
          <span className="text-muted">{isAuthenticated ? 'Online' : 'Offline'}</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center h-full text-center px-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary-muted flex items-center justify-center mb-4 animate-float">
              <Sparkles size={32} className="text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Good day. I am JARVIS.</h3>
            <p className="text-sm text-muted mb-6 max-w-sm">
              {isAuthenticated
                ? 'I am online and ready. How may I assist you?'
                : 'Connect your Google account to unlock the full experience.'}
            </p>
            {isAuthenticated && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <motion.button
                    key={prompt}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => sendMessage(prompt)}
                    className="text-left text-xs p-3 rounded-xl bg-card border border-border hover:border-primary/30 text-muted hover:text-foreground transition-colors"
                  >
                    {prompt}
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={clsx(
                'flex items-start gap-3',
                msg.role === 'user' && 'flex-row-reverse',
              )}
            >
              <div
                className={clsx(
                  'w-8 h-8 rounded-full flex items-center justify-center shrink-0 border',
                  msg.role === 'user'
                    ? 'bg-secondary-muted border-secondary/30 text-secondary'
                    : 'bg-primary-muted border-primary/30 text-primary',
                )}
              >
                {msg.role === 'user' ? <UserIcon size={14} /> : <Bot size={14} />}
              </div>
              <div
                className={clsx(
                  'max-w-[85%] rounded-2xl px-4 py-3 border',
                  msg.role === 'user'
                    ? 'bg-secondary-muted border-secondary/20 rounded-tr-sm'
                    : 'bg-card border-border rounded-tl-sm',
                )}
              >
                <div className="prose-jarvis text-sm">
                  <ReactMarkdown>{msg.content || (msg.isStreaming ? ' ' : '')}</ReactMarkdown>
                </div>
                {msg.isStreaming && !msg.content && <ThinkingDots />}
                {msg.isStreaming && msg.content && (
                  <span className="inline-block w-0.5 h-4 ml-0.5 bg-primary animate-pulse align-middle" />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && messages[messages.length - 1]?.content === '' && (
          <div className="flex items-center gap-2 text-muted text-xs pl-11">
            <Bot size={14} />
            <span>JARVIS is thinking</span>
            <ThinkingDots />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-card/50">
        <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
          <button
            type="button"
            disabled
            className="btn-ghost p-2 opacity-40 cursor-not-allowed"
            aria-label="Upload image (coming soon)"
            title="Image upload — coming soon"
          >
            <ImagePlus size={18} />
          </button>
          <button
            type="button"
            disabled
            className="btn-ghost p-2 opacity-40 cursor-not-allowed"
            aria-label="Voice input (coming soon)"
            title="Voice input — coming soon"
          >
            <Mic size={18} />
          </button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!isAuthenticated || isTyping}
            placeholder={isAuthenticated ? 'Type your command...' : 'Connect Google to use JARVIS'}
            className="input-field flex-1 py-2.5"
            aria-label="Chat message"
          />
          <motion.button
            type="submit"
            disabled={!isAuthenticated || isTyping || !input.trim()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary p-2.5 rounded-xl"
            aria-label="Send message"
          >
            <Send size={18} />
          </motion.button>
        </form>
      </div>
      </div>
    </div>
  );
};

export default AgentChat;
