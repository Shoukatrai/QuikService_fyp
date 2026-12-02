
import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
  Star,
  MapPin,
  Heart,
  ArrowUpRight,
  Wrench,
  Zap,
  Paintbrush,
  Droplets,
  SprayCan,
  RotateCcw,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";

const SERVICES = [
  {
    id: 1,
    title: "Professional Home Cleaning",
    category: "Cleaning",
    provider: "CleanPro Services",
    rating: 4.9,
    reviews: 124,
    price: 2500,
    location: "Karachi",
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=900",
    description:
      "Complete home cleaning with professional equipment and experienced staff.",
    featured: true,
    verified: true,
  },
  {
    id: 2,
    title: "Electrical Repair & Installation",
    category: "Electrical",
    provider: "Ali Electric Works",
    rating: 4.8,
    reviews: 98,
    price: 1800,
    location: "Karachi",
    image:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=900",
    description:
      "Safe electrical repairs, wiring and installation by skilled electricians.",
    featured: false,
    verified: true,
  },
  {
    id: 3,
    title: "Expert Plumbing Services",
    category: "Plumbing",
    provider: "QuickFix Plumbing",
    rating: 4.9,
    reviews: 87,
    price: 1500,
    location: "Karachi",
    image:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=900",
    description:
      "Reliable plumbing solutions for leakage, pipe fitting and bathroom repairs.",
    featured: true,
    verified: true,
  },
  {
    id: 4,
    title: "Interior & Exterior Painting",
    category: "Painting",
    provider: "ColorCraft",
    rating: 4.7,
    reviews: 65,
    price: 4500,
    location: "Karachi",
    image:
      "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=900",
    description:
      "Give your home a fresh look with quality painting and finishing.",
    featured: false,
    verified: true,
  },
  {
    id: 5,
    title: "AC Repair & Maintenance",
    category: "Repair",
    provider: "CoolTech Solutions",
    rating: 4.8,
    reviews: 112,
    price: 2000,
    location: "Karachi",
    image:
      "https://images.unsplash.com/photo-1631545806609-4b6d1b3c4c5b?w=900",
    description:
      "Professional AC servicing, maintenance and troubleshooting.",
    featured: true,
    verified: true,
  },
  {
    id: 6,
    title: "Furniture & Wood Repair",
    category: "Repair",
    provider: "WoodWorks Studio",
    rating: 4.6,
    reviews: 53,
    price: 2200,
    location: "Karachi",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900",
    description:
      "Furniture repair, wood polishing and custom carpentry services.",
    featured: false,
    verified: false,
  },
  {
    id: 7,
    title: "Deep Kitchen Cleaning",
    category: "Cleaning",
    provider: "Sparkle Home Care",
    rating: 4.9,
    reviews: 76,
    price: 3000,
    location: "Karachi",
    image:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=900",
    description:
      "Detailed kitchen cleaning including cabinets, counters and appliances.",
    featured: false,
    verified: true,
  },
  {
    id: 8,
    title: "Home Wiring & Lighting",
    category: "Electrical",
    provider: "PowerFix Electricians",
    rating: 4.7,
    reviews: 42,
    price: 2800,
    location: "Karachi",
    image:
      "https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=900",
    description:
      "Professional lighting installation and home electrical wiring.",
    featured: false,
    verified: true,
  },
  {
    id: 9,
    title: "Bathroom Plumbing Repair",
    category: "Plumbing",
    provider: "Master Plumbing",
    rating: 4.8,
    reviews: 91,
    price: 1700,
    location: "Karachi",
    image:
      "https://images.unsplash.com/photo-1620626011761-996317b8d101?w=900",
    description:
      "Bathroom fittings, drainage and water leakage repair services.",
    featured: false,
    verified: true,
  },
];

const CATEGORIES = [
  { name: "All Services", icon: Sparkles, value: "All" },
  { name: "Cleaning", icon: SprayCan, value: "Cleaning" },
  { name: "Repair", icon: Wrench, value: "Repair" },
  { name: "Plumbing", icon: Droplets, value: "Plumbing" },
  { name: "Electrical", icon: Zap, value: "Electrical" },
  { name: "Painting", icon: Paintbrush, value: "Painting" },
];

const formatPrice = (price) => `Rs. ${price.toLocaleString("en-PK")}`;

function ServiceCard({ service, isFavorite, onFavorite }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-black/20">
      <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={service.image}
          alt={service.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />

        <div className="absolute left-3 top-3 flex gap-2">
          {service.featured && (
            <span className="flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-sm">
              <Sparkles size={12} />
              Featured
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onFavorite(service.id)}
          aria-label={
            isFavorite ? "Remove from favorites" : "Add to favorites"
          }
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm transition hover:scale-105 hover:text-rose-500 dark:bg-slate-900/90 dark:text-slate-300"
        >
          <Heart
            size={17}
            fill={isFavorite ? "currentColor" : "none"}
            className={isFavorite ? "text-rose-500" : ""}
          />
        </button>

        <span className="absolute bottom-3 left-3 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          {service.category}
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400">
            <MapPin size={14} className="text-brand-600 dark:text-brand-400" />
            {service.location}
          </div>

          <div className="flex shrink-0 items-center gap-1 text-sm font-bold text-slate-800 dark:text-slate-200">
            <Star size={14} fill="#fbbf24" stroke="#fbbf24" />
            {service.rating}
            <span className="font-normal text-slate-400">
              ({service.reviews})
            </span>
          </div>
        </div>

        <h3 className="line-clamp-1 text-base font-extrabold text-ink-900 transition group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-400 sm:text-lg">
          {service.title}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-slate-500 dark:text-slate-400">
          {service.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Starting from</p>
            <p className="text-lg font-extrabold text-brand-700 dark:text-brand-400">
              {formatPrice(service.price)}
            </p>
          </div>

          <div className="flex items-center gap-1 text-right">
            {service.verified && (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck size={15} />
                Verified
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <span className="max-w-[65%] truncate text-sm font-semibold text-slate-600 dark:text-slate-300">
              {service.provider}
            </span>

            <button
              type="button"
              onClick={() =>
                window.location.assign(
                  `/customer/services/${service.id}`
                )
              }
              className="flex shrink-0 items-center gap-1 rounded-lg bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-400 dark:hover:bg-brand-500/20"
            >
              View Details
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function BrowseServices() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("recommended");
  const [maxPrice, setMaxPrice] = useState(10000);
  const [favorites, setFavorites] = useState([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const resetFilters = () => {
    setSearch("");
    setActiveCategory("All");
    setSortBy("recommended");
    setMaxPrice(10000);
    setVerifiedOnly(false);
  };

  const filteredServices = useMemo(() => {
    let result = SERVICES.filter((service) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        service.title.toLowerCase().includes(query) ||
        service.provider.toLowerCase().includes(query) ||
        service.category.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query);

      const matchesCategory =
        activeCategory === "All" ||
        service.category === activeCategory;

      const matchesPrice = service.price <= maxPrice;

      const matchesVerified =
        !verifiedOnly || service.verified;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesVerified
      );
    });

    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else {
      result.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          b.rating - a.rating
      );
    }

    return result;
  }, [search, activeCategory, maxPrice, verifiedOnly, sortBy]);

  const activeFilterCount = [
    activeCategory !== "All",
    maxPrice !== 10000,
    verifiedOnly,
  ].filter(Boolean).length;

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-slate-50 pb-12 dark:bg-slate-950">
        {/* Compact page header */}
        <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  <Sparkles size={14} />
                  Discover Services
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-3xl">
                  Find the right service
                  <span className="text-brand-600 dark:text-brand-400">
                    {" "}for your home.
                  </span>
                </h1>

                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                  Browse trusted professionals and book services easily.
                </p>
              </div>

              {/* Compact search */}
              <div className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-xl">
                <div className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-800">
                  <Search
                    size={18}
                    className="shrink-0 text-slate-400"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search services or providers..."
                    className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                      aria-label="Clear search"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:border-brand-500 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-brand-400 lg:hidden"
                >
                  <SlidersHorizontal size={17} />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-xs text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {/* Categories */}
          <section className="mb-7">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-ink-900 dark:text-white">
                Browse Categories
              </h2>

              <span className="text-xs text-slate-400">
                {CATEGORIES.length - 1} categories
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              {CATEGORIES.map((category) => {
                const Icon = category.icon;
                const isActive = activeCategory === category.value;

                return (
                  <button
                    key={category.value}
                    type="button"
                    onClick={() => setActiveCategory(category.value)}
                    className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                      isActive
                        ? "border-brand-600 bg-brand-600 text-white shadow-md shadow-brand-600/15"
                        : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-500 dark:hover:text-brand-400"
                    }`}
                  >
                    <Icon size={16} />
                    {category.name}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Content layout */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-7">
            {/* Desktop sidebar / Mobile collapsible filters */}
            <aside
              className={`${
                mobileFiltersOpen ? "block" : "hidden"
              } lg:sticky lg:top-24 lg:block`}
            >
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal
                      size={17}
                      className="text-brand-600 dark:text-brand-400"
                    />
                    <h3 className="font-extrabold text-ink-900 dark:text-white">
                      Filters
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                  >
                    <RotateCcw size={13} />
                    Reset
                  </button>
                </div>

                <div className="space-y-6 p-5">
                  {/* Price filter */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <label className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        Maximum Price
                      </label>
                      <span className="text-xs font-bold text-brand-700 dark:text-brand-400">
                        {formatPrice(maxPrice)}
                      </span>
                    </div>

                    <input
                      type="range"
                      min="1000"
                      max="10000"
                      step="500"
                      value={maxPrice}
                      onChange={(e) =>
                        setMaxPrice(Number(e.target.value))
                      }
                      className="h-2 w-full cursor-pointer accent-brand-600"
                    />

                    <div className="mt-2 flex justify-between text-xs text-slate-400">
                      <span>Rs. 1,000</span>
                      <span>Rs. 10,000</span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800" />

                  {/* Verified filter */}
                  <div>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={verifiedOnly}
                        onChange={(e) =>
                          setVerifiedOnly(e.target.checked)
                        }
                        className="mt-0.5 h-4 w-4 rounded accent-brand-600"
                      />

                      <span>
                        <span className="flex items-center gap-1.5 text-sm font-bold text-slate-800 dark:text-slate-200">
                          <ShieldCheck
                            size={16}
                            className="text-emerald-500"
                          />
                          Verified providers
                        </span>
                        <span className="mt-1 block text-xs text-slate-400">
                          Show only verified professionals
                        </span>
                      </span>
                    </label>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800" />

                  {/* Quick info */}
                  <div className="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10">
                    <div className="flex items-center gap-2 text-sm font-bold text-brand-800 dark:text-brand-300">
                      <ShieldCheck size={17} />
                      Book with confidence
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-brand-700/80 dark:text-brand-300/70">
                      Compare services and choose a professional that suits your needs.
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 p-4 dark:border-slate-800 lg:hidden">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="w-full rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
                  >
                    Show {filteredServices.length} Results
                  </button>
                </div>
              </div>
            </aside>

            {/* Services section */}
            <section className="min-w-0">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-ink-900 dark:text-white">
                    Available Services
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Showing{" "}
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {filteredServices.length}
                    </span>{" "}
                    services
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="sort-services"
                    className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400"
                  >
                    Sort by
                  </label>

                  <div className="relative min-w-0 flex-1 sm:flex-none">
                    <select
                      id="sort-services"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-9 text-sm font-semibold text-slate-700 outline-none transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 sm:w-48"
                    >
                      <option value="recommended">Recommended</option>
                      <option value="rating">Highest Rated</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                    </select>

                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* Active filters */}
              {(search || activeCategory !== "All" || verifiedOnly || maxPrice !== 10000) && (
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400">
                    Active:
                  </span>

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"
                    >
                      {search}
                      <X size={12} />
                    </button>
                  )}

                  {activeCategory !== "All" && (
                    <button
                      type="button"
                      onClick={() => setActiveCategory("All")}
                      className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"
                    >
                      {activeCategory}
                      <X size={12} />
                    </button>
                  )}

                  {verifiedOnly && (
                    <button
                      type="button"
                      onClick={() => setVerifiedOnly(false)}
                      className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"
                    >
                      Verified
                      <X size={12} />
                    </button>
                  )}

                  {maxPrice !== 10000 && (
                    <button
                      type="button"
                      onClick={() => setMaxPrice(10000)}
                      className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"
                    >
                      Under {formatPrice(maxPrice)}
                      <X size={12} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-bold text-slate-500 underline underline-offset-2 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* Service cards */}
              {filteredServices.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredServices.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      isFavorite={favorites.includes(service.id)}
                      onFavorite={toggleFavorite}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                    <Search size={25} />
                  </div>

                  <h3 className="mt-4 text-lg font-extrabold text-ink-900 dark:text-white">
                    No services found
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                    We couldn't find services matching your search or filters.
                    Try changing your search or resetting the filters.
                  </p>

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
                  >
                    <RotateCcw size={15} />
                    Reset Filters
                  </button>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </CustomerLayout>
  );
}
