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
          className="fixed bottom-24 right-4 z-50 flex h-[28rem] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-line bg-surface text-ink shadow-2xl shadow-navy-950/20 transition-colors sm:right-6 dark:shadow-navy-950/70"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-line bg-gradient-to-r from-brand-500 to-brand-700 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-lg ring-1 ring-white/25 backdrop-blur-sm">
                🤖
              </span>

              <div>
                <p className="font-bold leading-tight text-white">Quikit</p>
                <p className="text-xs text-white/80">QuikService assistant</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl p-1.5 text-white/85 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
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
          <div className="flex-1 space-y-3 overflow-y-auto bg-page p-4">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.from === "me"
                    ? "ml-auto rounded-br-md bg-gradient-to-r from-brand-500 to-brand-400 font-medium text-white shadow-md shadow-brand-500/25"
                    : "rounded-bl-md border border-line bg-surface text-ink shadow-sm"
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
                    type="button"
                    onClick={() => ask(s)}
                    className="rounded-full border border-brand-500/40 bg-surface px-3 py-1.5 text-xs font-semibold text-brand-500 transition-all hover:border-brand-500 hover:bg-brand-500 hover:text-white dark:text-brand-300 dark:hover:text-white cursor-pointer"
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
            className="flex gap-2 border-t border-line bg-surface p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question..."
              aria-label="Message Quikit"
              className="min-w-0 flex-1 rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm font-medium text-ink caret-brand-400 outline-none transition-all placeholder:text-muted focus:border-brand-500 focus:ring-2 focus:ring-brand-500/25"
            />

            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-brand-500 to-brand-400 px-4 text-sm font-bold text-white shadow-md shadow-brand-500/30 transition-all hover:from-brand-600 hover:to-brand-500 cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating Chat Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close Quikit assistant" : "Open Quikit assistant"}
        aria-expanded={open}
        className="fixed bottom-5 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-2xl text-white shadow-xl shadow-brand-500/45 ring-2 ring-brand-300/30 transition-all duration-200 hover:scale-105 hover:shadow-brand-500/60 cursor-pointer sm:right-6"
      >
        {open ? "×" : "💬"}
      </button>
    </>
  );
}
