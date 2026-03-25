'use client';

import { Suspense, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

type ChatMessage = {
  id: string;
  sender: 'bot' | 'user';
  text: string;
};

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'm-1', sender: 'bot', text: 'Hi, I am the MASA AI assistant. I can help with pricing, timelines, and project planning.' },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [chatMode, setChatMode] = useState<'ai' | 'fallback'>('fallback');
  const [leadDraft, setLeadDraft] = useState({ name: '', email: '', projectType: 'Web Development' });
  const [showCaptureForm, setShowCaptureForm] = useState(false);

  const quickActions = useMemo(
    () => [
      'What are your pricing options?',
      'How long does a SaaS MVP take?',
      'I want to book a strategy call',
    ],
    []
  );

  const addMessage = (sender: 'bot' | 'user', text: string) => {
    const nextMessage: ChatMessage = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sender,
      text,
    };

    setMessages((prev) => [...prev, nextMessage]);

    if (sender === 'bot' && !isOpen) {
      setUnreadCount((prev) => prev + 1);
    }
  };

  const quickLeadCapture = async (contextMessage: string) => {
    if (!leadDraft.name || !leadDraft.email) {
      setShowCaptureForm(true);
      return;
    }

    const qualifiedLead = {
      name: leadDraft.name,
      email: leadDraft.email,
      message: `Chat inquiry: ${contextMessage}`,
      source: 'chatbot',
      projectType: leadDraft.projectType,
      budgetRange: 'Unknown',
    };

    await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(qualifiedLead),
    });

    addMessage('bot', 'Great, your details are saved. Our team will reach out shortly.');
  };

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    addMessage('user', text.trim());
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text.trim() }),
      });

      const payload = await response.json();
      const botReply = payload?.data?.reply || 'Sorry, I could not process that.';
      const mode = payload?.data?.mode === 'ai' ? 'ai' : 'fallback';
      setChatMode(mode);

      addMessage('bot', botReply);

      if (payload?.data?.shouldCaptureLead) {
        await quickLeadCapture(text.trim());
        addMessage('bot', 'I have marked your interest. You can also book directly: https://calendly.com');
      }
    } catch {
      addMessage('bot', 'Something went wrong. Please try again.');
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <Suspense fallback={<div>Loading chatbot...</div>}>
      <div className="fixed bottom-6 right-6 z-40">
        <AnimatePresence>
          {!isOpen && (
            <motion.button
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              onClick={() => setIsOpen(true)}
              className="relative rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-blue-600"
              aria-label="Open chat assistant"
              aria-expanded={isOpen}
              aria-controls="masa-chat-panel"
            >
              Chat With MASA AI
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </motion.button>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              id="masa-chat-panel"
              className="flex max-h-[34rem] w-[min(22rem,calc(100vw-1.5rem))] flex-col rounded-2xl border border-cyan-400/30 bg-primary/95 p-4 shadow-2xl backdrop-blur"
              role="dialog"
              aria-label="MASA Assistant chat"
            >
              <div className="mb-4 flex items-center justify-between border-b border-secondary pb-4">
                <div>
                  <h3 className="font-bold text-white">MASA Assistant</h3>
                  <p className="text-xs text-slate-300">
                    Mode: {chatMode === 'ai' ? 'AI powered' : 'Guided fallback'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setUnreadCount(0);
                  }}
                  className="rounded-md p-1 text-slate-300 transition-colors hover:text-white"
                  aria-label="Close chat assistant"
                >
                  x
                </button>
              </div>

              <div className="mb-4 flex-1 space-y-3 overflow-y-auto pr-1" aria-live="polite" aria-atomic="false">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-xl p-3 text-sm ${
                      msg.sender === 'bot'
                        ? 'border border-secondary bg-secondary/50 text-gray-200'
                        : 'ml-8 border border-cyan-400/30 bg-accent/20 text-white'
                    }`}
                  >
                    <p>{msg.text}</p>
                  </motion.div>
                ))}
                {isTyping && <p className="text-xs text-slate-300">Assistant is typing...</p>}
              </div>

              <div className="mb-4 grid gap-2">
                {quickActions.map((action) => (
                  <button
                    key={action}
                    onClick={() => void sendMessage(action)}
                    className="w-full rounded-lg border border-secondary bg-secondary/30 p-2 text-left text-xs text-gray-300 transition-colors hover:bg-secondary hover:text-white"
                  >
                    {action}
                  </button>
                ))}
              </div>

              {showCaptureForm && (
                <div className="mb-4 space-y-2 rounded-lg border border-cyan-400/30 bg-cyan-500/10 p-3">
                  <p className="text-xs text-cyan-100">Share details for a faster callback:</p>
                  <input
                    type="text"
                    placeholder="Your name"
                    value={leadDraft.name}
                    onChange={(e) => setLeadDraft((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full rounded border border-secondary bg-primary/40 p-2 text-sm text-white"
                  />
                  <input
                    type="email"
                    placeholder="Your email"
                    value={leadDraft.email}
                    onChange={(e) => setLeadDraft((prev) => ({ ...prev, email: e.target.value }))}
                    className="w-full rounded border border-secondary bg-primary/40 p-2 text-sm text-white"
                  />
                  <select
                    value={leadDraft.projectType}
                    onChange={(e) => setLeadDraft((prev) => ({ ...prev, projectType: e.target.value }))}
                    className="w-full rounded border border-secondary bg-primary/40 p-2 text-sm text-white"
                  >
                    <option>Web Development</option>
                    <option>AI Solution</option>
                    <option>SaaS Platform</option>
                  </select>
                  <button
                    onClick={() => {
                      void quickLeadCapture('Interested via chatbot capture form');
                      setShowCaptureForm(false);
                    }}
                    className="w-full rounded bg-accent px-3 py-2 text-sm font-semibold text-white"
                  >
                    Save and Request Callback
                  </button>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      void sendMessage(input);
                    }
                  }}
                  className="flex-1 rounded-lg border border-secondary bg-secondary/40 p-2 text-sm text-white focus:border-accent focus:outline-none"
                />
                <button
                  onClick={() => void sendMessage(input)}
                  className="rounded-lg bg-accent px-3 text-white transition-colors hover:bg-blue-600"
                >
                  Send
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Suspense>
  );
}
