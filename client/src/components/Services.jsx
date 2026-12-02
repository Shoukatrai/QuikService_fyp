
import { Link } from "react-router-dom";
import SectionHeading from "./SectionHeading.jsx";

// Static data - Backend par GET /api/categories se aayega.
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

export default function Services() {
  return (
    <section
      id="services"
      className="scroll-mt-24 bg-white py-20 transition-colors duration-300 dark:bg-slate-950 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <SectionHeading
          eyebrow="Services"
          title="Whatever your home needs"
          subtitle="Choose a category and book a verified professional in a few taps."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to="/get-started"
              className="group relative flex flex-col rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-200 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-brand-600/10 hover:ring-brand-600/40 dark:bg-slate-900 dark:ring-slate-800 dark:hover:bg-slate-800 dark:hover:shadow-brand-500/10 dark:hover:ring-brand-500/50"
            >
              {/* Category Icon */}
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-3xl shadow-sm ring-1 ring-slate-200 transition-colors group-hover:bg-brand-50 dark:bg-slate-800 dark:ring-slate-700 dark:group-hover:bg-brand-900/30">
                {c.emoji}
              </span>

              {/* Category Name */}
              <h3 className="mt-5 text-xl font-bold text-ink-900 transition-colors dark:text-white">
                {c.name}
              </h3>

              {/* Description */}
              <p className="mt-1.5 flex-1 leading-relaxed text-slate-600 dark:text-slate-400">
                {c.desc}
              </p>

              {/* Book Now */}
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition-colors dark:text-brand-400">
                Book now

                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
