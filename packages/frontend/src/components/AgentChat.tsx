import React, { useEffect, useState, useRef } from 'react';
import { Send, Bot, User as UserIcon } from 'lucide-react';
import { useAuthStore } from '@/store';
import ReactMarkdown from 'react-markdown';
import clsx from 'clsx';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

const AgentChat: React.FC = () => {
  const { isAuthenticated, token } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !isAuthenticated) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      // Stream response using SSE
      const response = await fetch('http://localhost:3001/api/ai/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: userMessage.content })
      });

      if (!response.ok) throw new Error('Network response was not ok');
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) return;

      const assistantMessageId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: assistantMessageId, role: 'assistant', content: '', isStreaming: true }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.trim() !== '');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') {
              setMessages(prev => prev.map(msg => msg.id === assistantMessageId ? { ...msg, isStreaming: false } : msg));
              setIsTyping(false);
              continue;
            }
            try {
              const data = JSON.parse(dataStr);
              if (data.type === 'token') {
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessageId 
                    ? { ...msg, content: msg.content + data.text } 
                    : msg
                ));
              } else if (data.type === 'tool_call') {
                 setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessageId 
                    ? { ...msg, content: msg.content + `\n\n> 🔧 **Using tool:** \`${data.tool}\`...\n\n` } 
                    : msg
                ));
              }
            } catch (e) {
              console.error('Error parsing SSE data', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setIsTyping(false);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: 'An error occurred while processing your request.' }]);
    }
  };

  return (
    <div className="flex flex-col h-full glass">
      <div className="p-4 border-b border-glass-darker flex items-center justify-between bg-glass-default rounded-t-xl">
        <div className="flex items-center space-x-2">
          <Bot className="text-neon-cyan" size={24} />
          <h2 className="font-semibold text-lg tracking-wide">JARVIS Assistant</h2>
        </div>
        <div className="flex items-center space-x-2 text-xs">
          <span className="relative flex h-3 w-3">
            <span className={clsx("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", isAuthenticated ? "bg-green-400" : "bg-red-400")}></span>
            <span className={clsx("relative inline-flex rounded-full h-3 w-3", isAuthenticated ? "bg-green-500" : "bg-red-500")}></span>
          </span>
          <span className="text-foreground-muted">{isAuthenticated ? 'Online' : 'Offline'}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-foreground-muted opacity-50 space-y-4">
            <Bot size={48} className="text-neon-cyan" />
            <p>I am online and ready. How may I assist you?</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div key={msg.id} className={clsx("flex items-start space-x-3", msg.role === 'user' ? "flex-row-reverse space-x-reverse" : "")}>
            <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center shrink-0 border", 
              msg.role === 'user' ? "bg-neon-purple/20 border-neon-purple/50 text-neon-purple" : "bg-neon-cyan/20 border-neon-cyan/50 text-neon-cyan"
            )}>
              {msg.role === 'user' ? <UserIcon size={16} /> : <Bot size={16} />}
            </div>
            <div className={clsx("max-w-[80%] rounded-2xl px-4 py-3 shadow-glass",
              msg.role === 'user' ? "bg-neon-purple/10 border border-neon-purple/20 rounded-tr-none" : "bg-glass-darker border border-glass-default rounded-tl-none"
            )}>
              <div className="prose prose-invert max-w-none text-sm">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
              {msg.isStreaming && <span className="inline-block w-2 h-4 ml-1 bg-neon-cyan animate-pulse" />}
            </div>
          </div>
        ))}
        {isTyping && !messages[messages.length - 1]?.isStreaming && (
          <div className="flex items-center space-x-2 text-foreground-muted">
            <Bot size={16} className="animate-bounce" />
            <span className="text-xs">JARVIS is thinking...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-glass-darker bg-glass-default rounded-b-xl">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!isAuthenticated || isTyping}
            placeholder={isAuthenticated ? "Type your command..." : "Please log in to use JARVIS"}
            className="w-full bg-background/50 border border-glass-darker rounded-xl py-3 pl-4 pr-12 text-foreground focus:outline-none focus:border-neon-cyan/50 transition-colors disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!isAuthenticated || isTyping || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-neon-cyan hover:bg-neon-cyan/10 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AgentChat;
