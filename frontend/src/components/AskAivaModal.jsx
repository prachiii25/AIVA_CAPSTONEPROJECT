import React, { useState, useRef, useEffect } from 'react';
import { X, Sparkles, Send, Bot, User, Copy, Check, Trash2, AlertCircle } from 'lucide-react';

const QUICK_PROMPTS = [
  {
    label: '📝 Product description',
    prompt: 'Write an engaging product description and listing title for my craft.',
  },
  {
    label: '💰 Pricing advice',
    prompt: 'Review my current product prices and suggest improvements for better margins.',
  },
  {
    label: '📣 Social caption',
    prompt: 'Write 2 Instagram captions with hashtags to promote my handcrafted pieces.',
  },
  {
    label: '💬 Customer reply',
    prompt: 'Draft a warm, professional reply to a customer asking about custom orders and shipping time.',
  },
  {
    label: '📦 Inventory check',
    prompt: 'Check my current stock levels and tell me which items I should restock first.',
  },
  {
    label: '📈 Growth ideas',
    prompt: 'Give me 3 practical ideas to grow my artisan studio sales this month.',
  },
];

function createWelcomeMessage(user) {
  const firstName = user?.fullName?.trim()?.split(' ')[0] || 'Maker';
  const studio = user?.studioName ? ` for ${user.studioName}` : '';
  return {
    id: 'welcome',
    sender: 'aiva',
    text: `Hello ${firstName}! I'm AIVA, your AI studio assistant${studio}. Ask me for product descriptions, pricing advice, social media captions, customer replies, or inventory tips.`,
  };
}

/**
 * AskAivaModal Component
 * Interactive AI business assistant chat connected to /api/ai/chat.
 */
export default function AskAivaModal({ isOpen, onClose, user }) {
  const [messages, setMessages] = useState(() => [createWelcomeMessage(user)]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      inputRef.current?.focus();
    }
  }, [isOpen, messages, isLoading]);

  if (!isOpen) return null;

  const handleClearChat = () => {
    setMessages([createWelcomeMessage(user)]);
    setErrorMsg('');
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard unavailable in this context
    }
  };

  const sendMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: trimmed,
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-10)
      .map((m) => ({ sender: m.sender, text: m.text }));

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || 'Could not reach AIVA AI right now.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'aiva',
          text: data.reply,
        },
      ]);
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(inputText);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="AIVA Studio Assistant"
    >
      <div className="bg-[#FAF7F2] rounded-2xl sm:rounded-3xl w-full max-w-xl h-[90vh] sm:h-[600px] flex flex-col border border-[#EFE9DE] shadow-2xl overflow-hidden animate-in fade-in duration-150">
        {/* Modal Header */}
        <div className="bg-[#142234] text-white px-4 sm:px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-semibold text-base">AIVA Studio Assistant</h3>
                <span className="text-[10px] bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-stone-300">
                Connected to your studio &amp; catalog
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleClearChat}
              disabled={isLoading}
              title="Clear conversation"
              className="px-2.5 py-1.5 rounded-full hover:bg-white/10 flex items-center gap-1 text-xs text-stone-300 hover:text-white transition-colors disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AIVA Assistant"
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-stone-300 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message History */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 text-sm">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${
                msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${
                  msg.sender === 'user'
                    ? 'bg-[#A8422B] text-white'
                    : 'bg-[#142234] text-amber-300'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[82%] px-4 py-2.5 rounded-2xl ${
                  msg.sender === 'user'
                    ? 'bg-[#A8422B] text-white rounded-tr-none'
                    : 'bg-white border border-[#EFE9DE] text-[#222326] rounded-tl-none shadow-sm'
                }`}
              >
                <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {msg.text}
                </p>

                {msg.sender === 'aiva' && msg.id !== 'welcome' && (
                  <div className="mt-2 pt-1.5 border-t border-[#EFE9DE]/70 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 text-[11px] text-[#7B776F] hover:text-[#142234] transition-colors"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-[#3D6B52]" />
                          <span className="text-[#3D6B52] font-medium">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-[#7B776F] italic pl-9">
              <span className="w-2 h-2 rounded-full bg-[#A8422B] animate-pulse" />
              AIVA is thinking...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Error Banner */}
        {errorMsg && (
          <div className="mx-4 mb-2 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              className="text-red-500 hover:text-red-700 font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Suggested Quick Prompts */}
        <div className="px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar border-t border-[#EFE9DE] bg-[#F7F2E9] shrink-0">
          {QUICK_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={isLoading}
              onClick={() => setInputText(item.prompt)}
              className="text-[11px] whitespace-nowrap px-3 py-1 bg-white hover:bg-stone-50 rounded-full border border-stone-200 text-stone-700 transition-colors disabled:opacity-50"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 bg-white border-t border-[#EFE9DE] flex items-center gap-2 shrink-0"
        >
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            disabled={isLoading}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask AIVA about listings, pricing, captions, stock..."
            className="flex-1 px-4 py-2.5 rounded-full border border-[#EFE9DE] bg-[#FAF7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#142234]/30 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            aria-label="Send message"
            className="w-10 h-10 rounded-full bg-[#142234] hover:bg-[#1B2F49] text-white flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
