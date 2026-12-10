import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  Search,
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
  Clock,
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

  const hasProviderVerification =
    typeof item.verified === "boolean" ||
    typeof item.isVerified === "boolean" ||
    typeof providerObj?.isVerified === "boolean";

  const isVerified = hasProviderVerification
    ? Boolean(item.verified ?? item.isVerified ?? providerObj?.isVerified)
    : true; // Agar backend ne providerId populate nahi kiya toh service hide na ho

  return {
    id: item._id || item.id || `SRV-${idx + 1}`,
    title: item.title || item.name || "Untitled Service",
    category: item.category || "General",
    provider: providerName,
    rating: Number(item.rating ?? item.averageRating ?? 0) || 0,
    reviews:
      Number(item.numReviews ?? item.reviews ?? item.reviewCount ?? 0) || 0,
    price: Number(item.price ?? item.startingPrice ?? 0) || 0,
    duration: item.duration || "1–2 hrs",
    location:
      item.location ||
      item.city ||
      providerObj?.serviceArea ||
      providerObj?.city ||
      "Karachi",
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

        {service.featured && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-sm">
            <Sparkles size={12} />
            Featured
          </span>
        )}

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
            <span className="truncate">{service.location}</span>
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

        {service.duration && (
          <div className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-400">
            <Clock size={12} />
            <span>{service.duration}</span>
          </div>
        )}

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

          {service.verified && (
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck size={15} />
              Verified
            </span>
          )}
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

  const [categories, setCategories] = useState([
    { name: "All Services", icon: Sparkles, value: "All" },
  ]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  const [servicesArray, setServicesArray] = useState([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("recommended");
  const [favorites, setFavorites] = useState([]);

  const loadCategoriesAndServices = useCallback(async () => {
    setIsLoadingCategories(true);
    setIsLoadingServices(true);

    const token = Cookies.get("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const [catResult, srvResult] = await Promise.allSettled([
      axios.get(`${API_URL}/categories/all`, { headers }),
      axios.get(`${API_URL}/services/all`, { headers }),
    ]);

    let activeServices = [];
    if (srvResult.status === "fulfilled") {
      const rawList =
        srvResult.value.data?.services ||
        srvResult.value.data?.data ||
        (Array.isArray(srvResult.value.data) ? srvResult.value.data : []);

      if (Array.isArray(rawList)) {
        activeServices = rawList
          .map((item, idx) => normalizeService(item, idx))
          .filter((srv) => srv.isActive !== false && srv.verified);
      }
      setServicesArray(activeServices);
    } else {
      setServicesArray([]);
      toast.error(
        srvResult.reason?.response?.data?.message ||
          "Failed to load services from server.",
      );
    }
    setIsLoadingServices(false);

    if (catResult.status === "fulfilled") {
      const rawCats = Array.isArray(catResult.value.data?.categories)
        ? catResult.value.data.categories
        : Array.isArray(catResult.value.data)
          ? catResult.value.data
          : [];

      const seen = new Set();
      const dynamicCats = [];

      rawCats.forEach((cat) => {
        const label = String(cat.name || cat.title || "").trim();
        if (!label) return;
        const key = label.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        dynamicCats.push({
          name: label,
          value: label,
          icon: getCategoryIcon(label),
        });
      });

      // Agar /categories empty ho to services ki categories se pills bana lein
      if (dynamicCats.length === 0) {
        activeServices.forEach((srv) => {
          const label = String(srv.category || "").trim();
          if (!label) return;
          const key = label.toLowerCase();
          if (seen.has(key)) return;
          seen.add(key);
          dynamicCats.push({
            name: label,
            value: label,
            icon: getCategoryIcon(label),
          });
        });
      }

      setCategories([
        { name: "All Services", icon: Sparkles, value: "All" },
        ...dynamicCats,
      ]);
    } else {
      setCategories([{ name: "All Services", icon: Sparkles, value: "All" }]);
      toast.error(
        catResult.reason?.response?.data?.message ||
          "Failed to load categories.",
      );
    }
    setIsLoadingCategories(false);
  }, []);

  useEffect(() => {
    loadCategoriesAndServices();
  }, [loadCategoriesAndServices]);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const resetFilters = () => {
    setSearch("");
    setActiveCategory("All");
    setSortBy("recommended");
  };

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

      return matchesSearch && matchesCategory;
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
  }, [servicesArray, search, activeCategory, sortBy]);

  const isLoading = isLoadingCategories || isLoadingServices;

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-page pb-12 text-ink transition-colors">
        {/* Header + Search */}
        <section className="border-b border-line bg-surface transition-colors">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-500 dark:text-brand-400">
                  <Sparkles size={14} />
                  Discover Services
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  Find the right service
                  <span className="text-brand-500 dark:text-brand-400">
                    {" "}
                    for your home.
                  </span>
                </h1>

                <p className="mt-1.5 text-sm text-muted">
                  Browse verified professionals and book services easily.
                </p>
              </div>

              {/* Search input */}
              <div className="flex h-12 w-full items-center gap-2 rounded-xl border border-line bg-surface-alt px-4 transition focus-within:border-brand-500 focus-within:bg-surface focus-within:ring-4 focus-within:ring-brand-500/15 lg:max-w-md">
                <Search size={18} className="shrink-0 text-muted" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search services or providers..."
                  className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="text-muted transition hover:text-ink cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {/* Categories */}
          <section className="mb-7">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-ink">
                Browse Categories
              </h2>

              <span className="text-xs text-muted">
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
                    className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
                      isActive
                        ? "border-brand-500 bg-brand-500 text-white shadow-md shadow-brand-600/20"
                        : "border-line bg-surface text-muted hover:border-brand-500/50 hover:text-ink"
                    }`}
                  >
                    <Icon size={16} />
                    {category.name}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Services + Sort */}
          <section>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-ink">
                  Available Services
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {isLoading ? (
                    "Loading services..."
                  ) : (
                    <>
                      Showing{" "}
                      <span className="font-bold text-ink">
                        {filteredServices.length}
                      </span>{" "}
                      of{" "}
                      <span className="font-bold text-ink">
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
                  className="shrink-0 text-xs font-semibold text-muted"
                >
                  Sort by
                </label>

                <div className="relative min-w-0 flex-1 sm:flex-none">
                  <select
                    id="sort-services"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="h-10 w-full appearance-none rounded-xl border border-line bg-surface py-2 pl-3 pr-9 text-sm font-semibold text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 sm:w-48 cursor-pointer"
                  >
                    <option value="recommended" className="bg-surface text-ink">
                      Recommended
                    </option>
                    <option value="rating" className="bg-surface text-ink">
                      Highest Rated
                    </option>
                    <option value="price-low" className="bg-surface text-ink">
                      Price: Low to High
                    </option>
                    <option value="price-high" className="bg-surface text-ink">
                      Price: High to Low
                    </option>
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                  />
                </div>
              </div>
            </div>

            {(search || activeCategory !== "All") && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-muted">
                  Active:
                </span>

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="flex items-center gap-1 rounded-full border border-brand-500/25 bg-brand-500/15 px-3 py-1.5 text-xs font-semibold text-brand-600 transition hover:bg-brand-500/25 dark:text-brand-300 cursor-pointer"
                  >
                    {search}
                    <X size={12} />
                  </button>
                )}

                {activeCategory !== "All" && (
                  <button
                    type="button"
                    onClick={() => setActiveCategory("All")}
                    className="flex items-center gap-1 rounded-full border border-brand-500/25 bg-brand-500/15 px-3 py-1.5 text-xs font-semibold text-brand-600 transition hover:bg-brand-500/25 dark:text-brand-300 cursor-pointer"
                  >
                    {activeCategory}
                    <X size={12} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-bold text-muted underline underline-offset-2 transition hover:text-brand-500 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {isLoading && servicesArray.length === 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-80 animate-pulse rounded-2xl border border-line bg-surface"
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
                    onViewDetails={(id) => navigate(`/customer/services/${id}`)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-surface px-5 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-500 dark:text-brand-300">
                  <Search size={25} />
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-ink">
                  No services found
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                  {servicesArray.length === 0
                    ? "No verified provider services are available right now."
                    : "No services match your search or category filter."}
                </p>

                {servicesArray.length > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
                  >
                    <RotateCcw size={15} />
                    Reset Filters
                  </button>
                )}
              </div>
            )}
          </section>
        </main>
      </div>
    </CustomerLayout>
  );
}
