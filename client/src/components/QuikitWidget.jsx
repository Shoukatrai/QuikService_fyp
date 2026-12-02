import { useEffect, useRef, useState } from "react";

// Abhi static data hai. Backend banne par GET /api/categories se aayega.
export const CATEGORIES = [
  {
    id: "plumbing",
    name: "Plumbing",
    emoji: "🚰",
    desc: "Leaks, taps, pipes and geysers fixed fast.",
  },
  {
    id: "electrician",
    name: "Electrician",
    emoji: "💡",
    desc: "Wiring, switches, fans and safe repairs.",
  },
  {
    id: "ac-service",
    name: "AC Service",
    emoji: "❄️",
    desc: "Servicing, gas filling and installation.",
  },
  {
    id: "cleaning",
    name: "Home Cleaning",
    emoji: "🧹",
    desc: "Deep cleaning for rooms, sofas and carpets.",
  },
  {
    id: "carpenter",
    name: "Carpenter",
    emoji: "🪚",
    desc: "Furniture repair, doors and custom fittings.",
  },
  {
    id: "painting",
    name: "Painting",
    emoji: "🎨",
    desc: "Fresh interior and exterior paint jobs.",
  },
];

const SUGGESTIONS = [
  "What services do you offer?",
  "How does booking work?",
  "How do I become a provider?",
];

// MOCK jawab. Baad mein: POST /api/ai/quikit
// Backend Gemini ko call karega, API key sirf server par.
function mockReply(q) {
  const t = q.toLowerCase();

  if (t.includes("service") || t.includes("offer") || t.includes("categor"))
    return (
      "We currently offer: " + CATEGORIES.map((c) => c.name).join(", ") + "."
    );

  if (t.includes("book"))
    return "Choose a service, pick a date, time slot and address, then submit. Your booking starts as Pending and moves to Accepted once a provider takes it.";

  if (t.includes("provider") || t.includes("join") || t.includes("work"))
    return "Sign up as a provider, submit your category, CNIC and a verification document, and start accepting jobs once an admin approves you.";

  if (t.includes("price") || t.includes("cost") || t.includes("rate"))
    return "I don’t have published pricing yet. Exact prices are shown when you book a service.";

  if (t.includes("track") || t.includes("status"))
    return "Every booking moves through Pending, Accepted, On the Way, In Progress and Completed, and you can see each change live.";

  return "I can only answer from QuikService information. Try asking about our services, how booking works or becoming a provider.";
}

export default function QuikitWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");

  const [msgs, setMsgs] = useState([
    {
      from: "bot",
      text: "Hi! I’m Quikit 👋 Ask me about services, booking or becoming a provider.",
    },
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [msgs, open]);

  const ask = (q) => {
    const text = q.trim();

    if (!text) return;

    setMsgs((m) => [
      ...m,
      { from: "me", text },
      { from: "bot", text: mockReply(text) },
    ]);

    setInput("");
  };

  return (
    <>
      {/* Chat Window */}
      {open && (
        <div
          role="dialog"
          aria-label="Quikit assistant"
          className="fixed bottom-24 right-4 z-50 flex h-[28rem] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl bg-white shadow-2xl shadow-ink-900/30 ring-1 ring-slate-200 transition-colors duration-300 dark:bg-slate-900 dark:ring-slate-700 sm:right-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-brand-700 to-brand-600 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/20 text-lg">
                🤖
              </span>

              <div>
                <p className="font-bold leading-tight">Quikit</p>
                <p className="text-xs text-white/80">
                  QuikService assistant
                </p>
              </div>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 transition-colors hover:bg-white/15"
              aria-label="Close chat"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 transition-colors duration-300 dark:bg-slate-950">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.from === "me"
                    ? "ml-auto rounded-br-md bg-brand-600 text-white"
                    : "rounded-bl-md bg-white text-ink-900 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700"
                }`}
              >
                {m.text}
              </div>
            ))}

            {/* Suggested Questions */}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => ask(s)}
                    className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-600/30 transition-colors hover:bg-brand-50 dark:bg-slate-800 dark:text-brand-400 dark:ring-brand-500/30 dark:hover:bg-slate-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex gap-2 border-t border-slate-200 bg-white p-3 transition-colors duration-300 dark:border-slate-700 dark:bg-slate-900"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question..."
              aria-label="Message Quikit"
              className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none transition-all placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-brand-500 dark:focus:ring-brand-500/10"
            />

            <button
              type="submit"
              className="rounded-xl bg-accent-500 px-4 text-sm font-bold text-ink-900 transition-colors hover:bg-accent-400"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating Chat Button */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={
          open ? "Close Quikit assistant" : "Open Quikit assistant"
        }
        aria-expanded={open}
        className="fixed bottom-5 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-2xl text-white shadow-xl shadow-brand-600/40 transition-all duration-200 hover:scale-105 hover:shadow-brand-600/50 sm:right-6"
      >
        {open ? "×" : "💬"}
      </button>
    </>
  );
}