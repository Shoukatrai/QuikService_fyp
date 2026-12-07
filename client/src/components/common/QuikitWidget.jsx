import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { Sparkles, X, Send, Bot, User } from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const INITIAL_MESSAGES = [
  {
    id: "welcome",
    role: "assistant",
    text: "Hi! I'm Quikit. Ask me about QuikService categories, how booking & milestone tracking work, or how to get started.",
  },
];

const QUICK_PROMPTS = [
  "What categories are available?",
  "How does booking work?",
  "How do providers get verified?",
];

const QuikitWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend) => {
    const query = String(textToSend ?? input).trim();
    if (!query || isSending) return;

    const updatedHistory = [
      ...messages,
      { id: `${Date.now()}-u`, role: "user", text: query },
    ];
    setMessages(updatedHistory);
    if (textToSend === undefined) setInput("");
    setIsSending(true);

    try {
      const { data } = await axios.post(`${API_URL}/ai/quikit`, {
        message: query,
        history: updatedHistory.slice(-6).map(({ role, text }) => ({
          role,
          text,
        })),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          role: "assistant",
          text:
            data?.reply || "Sorry, I could not generate a response right now.",
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          role: "assistant",
          text:
            err.response?.data?.message ||
            "Network error while reaching Quikit assistant.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSend();
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <div className="mb-3 flex h-[430px] w-[340px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[370px]">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-white/15">
                <Sparkles size={16} />
              </div>
              <div>
                <p className="text-sm font-bold leading-none">Quikit AI</p>
                <p className="mt-1 text-[11px] text-brand-100">
                  QuikService Assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Quikit assistant"
              className="rounded-lg p-1 text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-3.5 text-xs">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2 ${
                    isUser ? "flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                      isUser
                        ? "bg-brand-600 text-white"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {isUser ? <User size={13} /> : <Bot size={13} />}
                  </div>
                  <div
                    className={`max-w-[78%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                      isUser
                        ? "bg-brand-600 text-white"
                        : "border border-slate-200 bg-white text-slate-700 shadow-2xs"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-center gap-2 text-slate-400">
                <Bot size={14} className="text-amber-600" />
                <span>Quikit is thinking...</span>
              </div>
            )}

            {/* Quick starters when only welcome message exists */}
            {messages.length === 1 && !isSending && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 transition hover:bg-brand-100"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services or booking..."
              maxLength={600}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-ink-900 outline-none focus:border-brand-500 focus:bg-white"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label="Send message"
              className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-40"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="ml-auto flex items-center gap-2 rounded-full bg-brand-600 px-4 py-3 text-xs font-bold text-white shadow-xl shadow-brand-600/30 transition hover:-translate-y-0.5 hover:bg-brand-700"
      >
        <Sparkles size={16} />
        <span>{isOpen ? "Close Quikit" : "Ask Quikit"}</span>
      </button>
    </div>
  );
};

export default QuikitWidget;
