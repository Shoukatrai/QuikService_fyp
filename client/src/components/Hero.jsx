import axios from "axios";
import { useCallback, useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_BASE_URL;

const ICON_PATHS = {
  wrench: (
    <>
      <path d="M10 3v4" />
      <path d="M7 3h6" />
      <path d="M4 11h12a3 3 0 0 1 3 3v3" />
      <path d="M4 9v4" />
      <path d="M19 20v1" />
    </>
  ),
  zap: <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />,
  sparkles: (
    <>
      <path d="M14 4 4 14" />
      <path d="m11 7 6 6" />
      <path d="M3 15c2 2 4 4 6 6l6-6-6-6-6 6Z" />
    </>
  ),
  hammer: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
      <path d="M9.5 20v-6h5v6" />
    </>
  ),
  paintbrush: (
    <>
      <path d="M12 4c2.5 3 4 5.5 4 8a4 4 0 0 1-8 0c0-2.5 1.5-5 4-8Z" />
      <path d="M6 14c-2 0-3 1.5-3 3 2.5 1 5 .5 6.5-1" />
      <path d="M18 14c2 0 3 1.5 3 3-2.5 1-5 .5-6.5-1" />
    </>
  ),
  layers: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
};

const STEPS = ["Pending", "Accepted", "On the Way", "In Progress", "Completed"];
const CURRENT_STEP = 2;

const Icon = ({ children, className = "h-5 w-5" }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

// Search Bar + Category Cards
function SearchAndCategories() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleSearch = (e) => {
    e.preventDefault();
    window.location.hash = "#services";
  };

  const handleCategoryClick = (name) => {
    setActiveCategory(name);
    if (name !== "More") {
      setQuery(name);
    }
    window.location.hash = "#services";
  };

  const getCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_URL}/categories/all`);
      const list = Array.isArray(response?.data?.categories)
        ? response.data.categories
        : [];
      setCategories(list);
    } catch (error) {
      console.error("Failed to fetch categories:", error.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getCategories();
  }, [getCategories]);

  return (
    <div>
      {/* Responsive Pill Search Bar */}
      <form
        onSubmit={handleSearch}
        className="flex items-center gap-1.5 rounded-2xl border border-line bg-surface/90 p-1.5 pl-3 shadow-xl shadow-navy-950/5 backdrop-blur-md transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15 dark:shadow-navy-950/50 sm:gap-2 sm:rounded-full sm:pl-4"
      >
        <Icon className="h-4 w-4 shrink-0 text-muted sm:h-5 sm:w-5">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </Icon>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for services..."
          aria-label="Search for services"
          className="min-w-0 flex-1 bg-transparent px-1.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none sm:px-2 sm:py-2.5 sm:text-base"
        />

        <button
          type="submit"
          className="shrink-0 cursor-pointer rounded-xl bg-gradient-to-r from-brand-500 to-brand-400 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-brand-500/35 transition hover:from-brand-600 hover:to-brand-500 sm:rounded-full sm:px-7 sm:py-3 sm:text-sm"
        >
          Search
        </button>
      </form>

      {/* Responsive Categories Grid */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 xs:grid-cols-3 sm:mt-6 sm:grid-cols-3 md:grid-cols-6 sm:gap-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse rounded-2xl border border-line bg-surface/70 sm:h-24"
              />
            ))
          : categories.map((cat, index) => {
              const isSelected = activeCategory === cat.name;
              const iconContent = ICON_PATHS[cat.icon] || ICON_PATHS.layers;

              return (
                <button
                  key={cat._id || cat.name || index}
                  type="button"
                  onClick={() => handleCategoryClick(cat.name)}
                  className={`group flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-3 text-center transition-all duration-200 sm:gap-2 sm:py-3.5 ${
                    isSelected
                      ? "border-brand-500 bg-surface-alt shadow-lg shadow-brand-500/20"
                      : "border-line bg-surface/85 hover:-translate-y-0.5 hover:border-brand-500/50 hover:bg-surface-alt"
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-xl transition sm:h-9 sm:w-9 ${
                      isSelected
                        ? "bg-brand-500 text-white shadow-sm shadow-brand-500/30"
                        : "bg-surface-alt text-brand-500 group-hover:bg-brand-500/15 dark:text-brand-300"
                    }`}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5">{iconContent}</Icon>
                  </span>

                  <span className="line-clamp-1 text-[11px] font-medium text-ink sm:text-xs">
                    {cat.name}
                  </span>
                </button>
              );
            })}
      </div>
    </div>
  );
}

// Right Side: Live Booking Card with Purple Halo Ring
function BookingPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md pt-2 sm:pt-4 lg:max-w-lg">
      {/* Purple Circular Halo Glow */}
      <div className="pointer-events-none absolute -inset-4 -z-10 rounded-full bg-gradient-to-tr from-brand-500/25 via-brand-300/15 to-transparent blur-3xl sm:-inset-6" />
      <div className="pointer-events-none absolute right-0 top-0 -z-10 h-56 w-56 rounded-full border border-brand-500/30 bg-brand-500/5 sm:-right-2 sm:-top-2 sm:h-72 sm:w-72" />

      {/* Floating Accepted Pill (Top Right) */}
      <div className="mb-3 flex justify-end sm:mb-0">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-xl shadow-navy-950/10 backdrop-blur-md dark:shadow-navy-950/50 sm:absolute sm:right-0 sm:-top-3 sm:z-10 sm:px-4 sm:py-2 lg:-right-2">
          <span className="grid h-4 w-4 place-items-center rounded-full bg-brand-500 text-white sm:h-5 sm:w-5">
            <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5">
              <path d="m5 12 5 5 9-10" />
            </Icon>
          </span>
          Request accepted
        </div>
      </div>

      {/* Main Card */}
      <div className="rounded-3xl border border-line bg-surface/95 p-4 shadow-2xl shadow-navy-950/10 backdrop-blur-xl dark:shadow-navy-950/60 sm:p-6">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2.5 sm:gap-3">
          <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/30 sm:h-12 sm:w-12">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 sm:h-6 sm:w-6"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
              </svg>
            </span>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink sm:text-base">
                Electrician
              </p>
              <p className="text-[11px] text-muted sm:text-xs">
                Booking #QS-1042
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-300 sm:px-3 sm:text-xs">
            On the Way
          </span>
        </div>

        {/* Provider Box */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-surface-alt p-3 sm:mt-5 sm:gap-3.5 sm:p-3.5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-300 text-xs font-bold text-white shadow-md shadow-brand-500/30 sm:h-11 sm:w-11 sm:text-sm">
            UE
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink sm:text-base">
              Usman Electric Works
            </p>

            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
              <span className="text-amber-400">★</span>
              <span className="font-semibold text-ink">4.9</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-medium text-brand-500 dark:text-brand-300">
                <Icon className="h-3.5 w-3.5">
                  <path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6l-8-3Z" />
                  <path d="m9 12 2 2 4-4" />
                </Icon>
                Verified
              </span>
            </p>
          </div>
        </div>

        {/* 5-Step Milestone Tracker */}
        <div className="mt-5 sm:mt-6">
          <div className="relative">
            <div className="absolute left-[10%] right-[10%] top-3 h-1 rounded-full bg-line sm:top-3.5" />
            <div
              className="absolute left-[10%] top-3 h-1 rounded-full bg-gradient-to-r from-brand-500 to-brand-300 sm:top-3.5"
              style={{
                width: `${(CURRENT_STEP / (STEPS.length - 1)) * 80}%`,
              }}
            />

            <ol className="relative grid grid-cols-5">
              {STEPS.map((step, i) => {
                const done = i <= CURRENT_STEP;
                const active = i === CURRENT_STEP;

                return (
                  <li
                    key={step}
                    aria-current={active ? "step" : undefined}
                    className="flex flex-col items-center px-0.5 text-center"
                  >
                    <span
                      className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold ring-4 ring-surface transition sm:h-7 sm:w-7 sm:text-xs ${
                        done
                          ? "bg-brand-500 text-white"
                          : "bg-surface-alt text-muted"
                      } ${
                        active
                          ? "shadow-lg shadow-brand-500/50 outline outline-2 outline-brand-300"
                          : ""
                      }`}
                    >
                      {i < CURRENT_STEP ? "✓" : i + 1}
                    </span>

                    <span
                      className={`mt-1.5 text-[9px] font-medium leading-tight sm:mt-2 sm:text-[11px] ${
                        done ? "text-ink" : "text-muted"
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

        {/* Footer Details */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-3.5 text-xs sm:mt-6 sm:gap-4 sm:pt-4 sm:text-sm">
          <div className="min-w-0">
            <p className="text-[11px] text-muted sm:text-xs">When</p>
            <p className="mt-0.5 truncate font-semibold text-ink">
              Today, 11:00 AM
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] text-muted sm:text-xs">Where</p>
            <p className="mt-0.5 truncate font-semibold text-ink">
              Gulshan-e-Iqbal
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Row: Floating Chat Toast + Trusted Pill */}
      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:mt-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface/95 px-3.5 py-2.5 shadow-xl shadow-navy-950/10 backdrop-blur-md dark:shadow-navy-950/50">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-500/15 text-brand-500 dark:text-brand-300 sm:h-9 sm:w-9">
            <Icon className="h-4 w-4">
              <path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.5A8 8 0 1 1 21 12Z" />
            </Icon>
          </span>

          <div className="min-w-0">
            <p className="text-[11px] text-muted">Usman · just now</p>
            <p className="truncate text-xs font-semibold text-ink sm:text-sm">
              I’ll be there in 20 mins
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface/95 px-3.5 py-2.5 shadow-xl shadow-navy-950/10 backdrop-blur-md dark:shadow-navy-950/50">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-500/15 text-brand-500 dark:text-brand-300">
            <Icon className="h-4 w-4">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </Icon>
          </span>

          <div className="leading-tight">
            <p className="text-[11px] text-muted">Trusted by</p>
            <p className="text-xs font-bold text-ink">500K+ Users</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Hero Section
export default function Hero() {
  return (
    <section
      id="home"
      className="relative isolate scroll-mt-24 overflow-hidden bg-page text-ink transition-colors"
    >
      {/* Ambient Purple / Navy Glows */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-brand-500/15 blur-[100px] sm:-left-28 sm:h-96 sm:w-96 sm:blur-[120px]" />
        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-brand-300/15 blur-[110px] sm:h-[28rem] sm:w-[28rem] sm:blur-[130px]" />
        <div className="absolute inset-0 bg-[radial-gradient(var(--border-subtle)_1px,transparent_1px)] opacity-55 [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-6 sm:gap-12 sm:px-6 sm:pb-16 sm:pt-10 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-24 lg:pt-14">
        {/* Left Column (7 cols) */}
        <div className="text-center lg:col-span-7 lg:text-left">
          {/* Top Badge */}
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-brand-600 shadow-sm dark:text-brand-300 sm:px-4 sm:text-sm">
            <span className="text-amber-400">★</span>
            Premium Service Platform
          </span>

          {/* Main Heading */}
          <h1 className="mt-4 text-3xl font-extrabold leading-[1.1] tracking-tight text-ink sm:mt-5 sm:text-5xl xl:text-6xl">
            Find the Best{" "}
            <span className="block bg-gradient-to-r from-brand-500 via-brand-400 to-brand-300 bg-clip-text text-transparent">
              Service Professionals
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-3 text-base font-medium text-muted sm:mt-4 sm:text-xl">
            Compare. Book. Relax.
          </p>

          <div className="mx-auto mt-6 max-w-2xl text-left sm:mt-7 lg:mx-0">
            <SearchAndCategories />
          </div>
        </div>

        {/* Right Column (5 cols) */}
        <div className="lg:col-span-5">
          <BookingPreview />
        </div>
      </div>
    </section>
  );
}
