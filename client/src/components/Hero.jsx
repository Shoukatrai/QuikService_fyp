
import { useState } from "react";

const CHIPS = [
  "Plumber",
  "Electrician",
  "AC Service",
  "Home Cleaning",
  "Carpenter",
];

const TRUST = [
  "CNIC-verified providers",
  "Live job tracking",
  "In-app chat",
];

const STEPS = [
  "Pending",
  "Accepted",
  "On the Way",
  "In Progress",
  "Completed",
];

const CURRENT_STEP = 2;

const Icon = ({ children, className = "h-5 w-5" }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

// Search Bar
function SearchBar() {
  const [query, setQuery] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    window.location.hash = "#services";
  };

  return (
    <div>
      <form
        onSubmit={onSubmit}
        className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-xl shadow-ink-900/10 ring-1 ring-slate-200 transition-colors focus-within:ring-2 focus-within:ring-brand-500 dark:bg-slate-900 dark:ring-slate-700"
      >
        <Icon className="ml-3 h-5 w-5 shrink-0 text-slate-400">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </Icon>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What service do you need?"
          aria-label="Search for a service"
          className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-base text-ink-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
        />

        <button
          type="submit"
          className="rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/40 transition-all hover:-translate-y-0.5 hover:bg-accent-400 sm:px-7"
        >
          Search
        </button>
      </form>

      {/* Popular Searches */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Popular:
        </span>

        {CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => setQuery(chip)}
            className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-600/30 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-brand-900/30 dark:hover:text-brand-400"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}

// Booking Preview
function BookingPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">

      {/* Background Glow */}
      <div className="absolute inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-500/30 to-accent-500/30 blur-2xl" />

      {/* Main Booking Card */}
      <div className="rounded-3xl bg-white p-5 shadow-2xl shadow-ink-900/15 ring-1 ring-slate-200 transition-colors dark:bg-slate-900 dark:ring-slate-700 sm:p-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
              </svg>
            </span>

            <div>
              <p className="font-bold text-ink-900 dark:text-white">
                Electrician
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Booking #QS-1042
              </p>
            </div>
          </div>

          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
            On the Way
          </span>
        </div>

        {/* Provider */}
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white">
            UE
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-ink-900 dark:text-white">
              Usman Electric Works
            </p>

            <p className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
              <span className="text-accent-500">★</span> 4.9 ·

              <span className="inline-flex items-center gap-1 font-medium text-brand-700 dark:text-brand-400">
                <Icon className="h-3.5 w-3.5">
                  <path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6l-8-3Z" />
                  <path d="m9 12 2 2 4-4" />
                </Icon>
                Verified
              </span>
            </p>
          </div>
        </div>

        {/* Milestone Tracker */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute left-[10%] right-[10%] top-3 h-1 rounded-full bg-slate-200 dark:bg-slate-700" />

            <div
              className="absolute left-[10%] top-3 h-1 rounded-full bg-brand-500"
              style={{
                width: `${(CURRENT_STEP / (STEPS.length - 1)) * 80}%`,
              }}
            />

            <ol className="relative grid grid-cols-5">
              {STEPS.map((step, i) => {
                const done = i <= CURRENT_STEP;

                return (
                  <li
                    key={step}
                    className="flex flex-col items-center text-center"
                  >
                    <span
                      className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ring-4 ring-white dark:ring-slate-900 ${
                        done
                          ? "bg-brand-600 text-white"
                          : "bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500"
                      } ${
                        i === CURRENT_STEP
                          ? "outline outline-4 outline-brand-100 dark:outline-brand-900"
                          : ""
                      }`}
                    >
                      {i < CURRENT_STEP ? "✓" : i + 1}
                    </span>

                    <span
                      className={`mt-2 text-[10px] font-semibold leading-tight sm:text-[11px] ${
                        done
                          ? "text-ink-900 dark:text-slate-200"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {step}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Booking Details */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm dark:border-slate-700">
          <div>
            <p className="text-slate-500 dark:text-slate-400">When</p>
            <p className="font-semibold text-ink-900 dark:text-white">
              Today, 11:00 AM
            </p>
          </div>

          <div>
            <p className="text-slate-500 dark:text-slate-400">Where</p>
            <p className="truncate font-semibold text-ink-900 dark:text-white">
              Gulshan-e-Iqbal
            </p>
          </div>
        </div>
      </div>

      {/* Floating Chat Card */}
      <div className="absolute -bottom-6 -left-2 hidden animate-float items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-xl shadow-ink-900/10 ring-1 ring-slate-200 motion-reduce:animate-none dark:bg-slate-900 dark:ring-slate-700 sm:flex lg:-left-8">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
          <Icon>
            <path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.5A8 8 0 1 1 21 12Z" />
          </Icon>
        </span>

        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Usman · just now
          </p>
          <p className="text-sm font-semibold text-ink-900 dark:text-white">
            I’ll be there in 20 mins
          </p>
        </div>
      </div>

      {/* Floating Accepted Card */}
      <div className="absolute -right-2 -top-5 hidden animate-float items-center gap-2 rounded-2xl bg-ink-900 px-4 py-3 text-white shadow-xl shadow-ink-900/30 [animation-delay:1.5s] motion-reduce:animate-none sm:flex lg:-right-6">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-500">
          <Icon className="h-4 w-4">
            <path d="m5 12 5 5 9-10" />
          </Icon>
        </span>

        <p className="text-sm font-semibold">Request accepted</p>
      </div>
    </div>
  );
}

// Hero Section
export default function Hero() {
  return (
    <section
      id="home"
      className="relative scroll-mt-24 overflow-hidden bg-slate-50 transition-colors duration-300 dark:bg-slate-950"
    >
      {/* Background Decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-100 opacity-80 blur-3xl dark:bg-brand-900/30" />

        <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-accent-400/20 blur-3xl dark:bg-accent-500/10" />

        <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)] dark:opacity-20 dark:[background-image:radial-gradient(#64748b_1px,transparent_1px)]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-14 pt-6 sm:px-6 sm:pt-8 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:pb-20 lg:pt-10">

        {/* Left Content */}
        <div>
          {/* Badge */}
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-brand-700 shadow-sm ring-1 ring-brand-600/20 dark:bg-slate-900 dark:text-brand-400 dark:ring-brand-500/30">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
            </span>

            Verified local service providers
          </span>

          {/* Heading */}
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink-900 dark:text-white sm:text-5xl xl:text-6xl">
            Trusted Home Services,{" "}
            <span className="bg-gradient-to-r from-brand-600 to-brand-500 bg-clip-text text-transparent">
              On Demand
            </span>
          </h1>

          {/* Description */}
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Find a plumber, electrician or AC technician near you. Book a time
            slot, track every milestone and chat with your provider — all in one
            place.
          </p>

          {/* Search */}
          <div className="mt-8 max-w-xl">
            <SearchBar />
          </div>

          {/* Trust Points */}
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {TRUST.map((t) => (
              <li
                key={t}
                className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-400">
                  <Icon className="h-3 w-3">
                    <path d="m5 12 5 5 9-10" />
                  </Icon>
                </span>

                {t}
              </li>
            ))}
          </ul>

          {/* Provider Link */}
          <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
            Are you a service provider?{" "}
            <a
              href="#provider"
              className="font-semibold text-brand-700 underline decoration-brand-600/30 underline-offset-4 hover:decoration-brand-600 dark:text-brand-400"
            >
              Register here
            </a>
          </p>
        </div>

        {/* Right Visual */}
        <BookingPreview />
      </div>
    </section>
  );
}
