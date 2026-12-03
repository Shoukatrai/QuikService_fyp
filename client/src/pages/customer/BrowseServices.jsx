import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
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
  Layers,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const CATEGORY_ICON_MAP = {
  cleaning: SprayCan,
  "home cleaning": SprayCan,
  plumbing: Droplets,
  electrical: Zap,
  painting: Paintbrush,
  repair: Wrench,
  carpentry: Wrench,
};

function getCategoryIcon(categoryName) {
  const key = (categoryName || "").trim().toLowerCase();
  return CATEGORY_ICON_MAP[key] || Layers;
}

function normalizeService(item, idx = 0) {
  const providerObj =
    item.provider && typeof item.provider === "object"
      ? item.provider
      : item.providerId && typeof item.providerId === "object"
        ? item.providerId
        : null;

  const providerName =
    item.providerName ||
    providerObj?.businessName ||
    providerObj?.name ||
    (typeof item.provider === "string" ? item.provider : "Verified Provider");

  const isVerified =
    typeof item.verified === "boolean"
      ? item.verified
      : typeof item.isVerified === "boolean"
        ? item.isVerified
        : Boolean(providerObj?.isVerified);

  const ratingRaw = Number(item.rating ?? item.averageRating ?? 0);
  const reviewsRaw = Number(item.reviews ?? item.reviewCount ?? 0);
  const priceRaw = Number(item.price ?? item.startingPrice ?? 0);

  return {
    id: item._id || item.id || `SRV-${idx + 1}`,
    title: item.title || item.name || "Untitled Service",
    category: item.category || "General",
    provider: providerName,
    rating: Number.isFinite(ratingRaw) ? ratingRaw : 0,
    reviews: Number.isFinite(reviewsRaw) ? reviewsRaw : 0,
    price: Number.isFinite(priceRaw) ? priceRaw : 0,
    location: item.location || item.city || providerObj?.city || "Karachi",
    image: item.image || item.imageUrl || item.thumbnail || "",
    description: item.description || "",
    featured: Boolean(item.featured ?? item.isFeatured),
    verified: isVerified,
    isActive: typeof item.isActive === "boolean" ? item.isActive : true,
  };
}

const formatPrice = (price) =>
  `Rs. ${Number(price || 0).toLocaleString("en-PK")}`;

function ServiceCard({ service, isFavorite, onFavorite, onViewDetails }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-black/20">
      <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
        {service.image && !imgError ? (
          <img
            src={service.image}
            alt={service.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <Layers size={32} />
          </div>
        )}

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
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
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
            {service.rating > 0 ? service.rating.toFixed(1) : "New"}
            {service.reviews > 0 && (
              <span className="font-normal text-slate-400">
                ({service.reviews})
              </span>
            )}
          </div>
        </div>

        <h3 className="line-clamp-1 text-base font-extrabold text-ink-900 transition group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-400 sm:text-lg">
          {service.title}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-slate-500 dark:text-slate-400">
          {service.description || "No description provided."}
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
              onClick={() => onViewDetails(service.id)}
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
  const navigate = useNavigate();

  // Step 1: Categories state
  const [categories, setCategories] = useState([
    { name: "All Services", icon: Sparkles, value: "All" },
  ]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  // Step 2: Saved services array state
  const [servicesArray, setServicesArray] = useState([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);

  // Filter & search states applied on saved servicesArray
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("recommended");
  const [maxPrice, setMaxPrice] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const loadCategoriesThenServices = useCallback(async () => {
    setIsLoadingCategories(true);
    setIsLoadingServices(false);

    const token = Cookies.get("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    // 1. Pehle categories fetch karein
    try {
      const catRes = await axios.get(`${API_URL}/categories`, { headers });
      const rawCats =
        catRes.data?.categories ||
        catRes.data?.data ||
        (Array.isArray(catRes.data) ? catRes.data : []);

      const mappedCats = [
        { name: "All Services", icon: Sparkles, value: "All" },
        ...rawCats
          .filter((c) => c?.isActive !== false)
          .map((cat) => {
            const label = cat.name || cat.title || "Category";
            return {
              name: label,
              value: label,
              icon: getCategoryIcon(label),
            };
          }),
      ];
      setCategories(mappedCats);
    } catch (err) {
      console.error("Error fetching categories:", err);
      setCategories([{ name: "All Services", icon: Sparkles, value: "All" }]);
      toast.error(err.response?.data?.message || "Failed to load categories.");
    } finally {
      setIsLoadingCategories(false);
    }

    // 2. Uske baad services fetch karke servicesArray mein save karein
    setIsLoadingServices(true);
    try {
      const srvRes = await axios.get(`${API_URL}/services`, { headers });
      const rawList =
        srvRes.data?.services ||
        srvRes.data?.data ||
        (Array.isArray(srvRes.data) ? srvRes.data : []);

      if (Array.isArray(rawList)) {
        const normalized = rawList
          .map((item, idx) => normalizeService(item, idx))
          .filter((srv) => srv.isActive !== false);
        setServicesArray(normalized);
      } else {
        setServicesArray([]);
      }
    } catch (err) {
      console.error("Error fetching services:", err);
      setServicesArray([]);
      toast.error(
        err.response?.data?.message || "Failed to load services from server.",
      );
    } finally {
      setIsLoadingServices(false);
    }
  }, []);

  useEffect(() => {
    loadCategoriesThenServices();
  }, [loadCategoriesThenServices]);

  const maxPriceCeiling = useMemo(() => {
    const highest = servicesArray.reduce(
      (max, srv) => (srv.price > max ? srv.price : max),
      0,
    );
    return highest > 0 ? Math.ceil(highest / 500) * 500 : 10000;
  }, [servicesArray]);

  const effectiveMaxPrice = maxPrice ?? maxPriceCeiling;

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const resetFilters = () => {
    setSearch("");
    setActiveCategory("All");
    setSortBy("recommended");
    setMaxPrice(null);
    setVerifiedOnly(false);
  };

  // Step 3: Filter & search directly inside saved servicesArray
  const filteredServices = useMemo(() => {
    const query = search.toLowerCase().trim();

    const result = servicesArray.filter((service) => {
      const matchesSearch =
        !query ||
        service.title.toLowerCase().includes(query) ||
        service.provider.toLowerCase().includes(query) ||
        service.category.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query) ||
        service.location.toLowerCase().includes(query);

      const matchesCategory =
        activeCategory === "All" ||
        service.category.toLowerCase() === activeCategory.toLowerCase();

      const matchesPrice = maxPrice === null ? true : service.price <= maxPrice;

      const matchesVerified = !verifiedOnly || service.verified;

      return (
        matchesSearch && matchesCategory && matchesPrice && matchesVerified
      );
    });

    const sorted = [...result];
    if (sortBy === "price-low") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => b.rating - a.rating);
    } else {
      sorted.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) || b.rating - a.rating,
      );
    }

    return sorted;
  }, [servicesArray, search, activeCategory, maxPrice, verifiedOnly, sortBy]);

  const activeFilterCount = [
    activeCategory !== "All",
    maxPrice !== null,
    verifiedOnly,
  ].filter(Boolean).length;

  const isLoading = isLoadingCategories || isLoadingServices;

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
                    {" "}
                    for your home.
                  </span>
                </h1>

                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                  Browse trusted professionals and book services easily.
                </p>
              </div>

              {/* Compact search */}
              <div className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-xl">
                <div className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-800">
                  <Search size={18} className="shrink-0 text-slate-400" />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search saved services or providers..."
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
                {Math.max(0, categories.length - 1)} categories
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => {
                const Icon = category.icon || Layers;
                const isActive =
                  activeCategory.toLowerCase() === category.value.toLowerCase();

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
                      <label
                        htmlFor="max-price-range"
                        className="text-sm font-bold text-slate-800 dark:text-slate-200"
                      >
                        Maximum Price
                      </label>
                      <span className="text-xs font-bold text-brand-700 dark:text-brand-400">
                        {formatPrice(effectiveMaxPrice)}
                      </span>
                    </div>

                    <input
                      id="max-price-range"
                      type="range"
                      min="500"
                      max={Math.max(1000, maxPriceCeiling)}
                      step="500"
                      value={Math.min(
                        effectiveMaxPrice,
                        Math.max(1000, maxPriceCeiling),
                      )}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer accent-brand-600"
                    />

                    <div className="mt-2 flex justify-between text-xs text-slate-400">
                      <span>Rs. 500</span>
                      <span>
                        {formatPrice(Math.max(1000, maxPriceCeiling))}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800" />

                  {/* Verified filter */}
                  <div>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={verifiedOnly}
                        onChange={(e) => setVerifiedOnly(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-brand-600"
                      />

                      <span>
                        <span className="flex items-center gap-1.5 text-sm font-bold text-slate-800 dark:text-slate-200">
                          <ShieldCheck size={16} className="text-emerald-500" />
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
                      Compare services and choose a professional that suits your
                      needs.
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
                    {isLoadingCategories ? (
                      "Loading categories..."
                    ) : isLoadingServices ? (
                      "Loading services..."
                    ) : (
                      <>
                        Showing{" "}
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {filteredServices.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {servicesArray.length}
                        </span>{" "}
                        services
                      </>
                    )}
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
              {(search ||
                activeCategory !== "All" ||
                verifiedOnly ||
                maxPrice !== null) && (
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

                  {maxPrice !== null && (
                    <button
                      type="button"
                      onClick={() => setMaxPrice(null)}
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
              {isLoading && servicesArray.length === 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                    />
                  ))}
                </div>
              ) : filteredServices.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredServices.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      isFavorite={favorites.includes(service.id)}
                      onFavorite={toggleFavorite}
                      onViewDetails={(id) =>
                        navigate(`/customer/services/${id}`)
                      }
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
                    {servicesArray.length === 0
                      ? "No active services are available in the database right now."
                      : "We couldn't find services matching your search or filters. Try changing your search or resetting the filters."}
                  </p>

                  {servicesArray.length > 0 && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
                    >
                      <RotateCcw size={15} />
                      Reset Filters
                    </button>
                  )}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </CustomerLayout>
  );
}
