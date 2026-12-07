import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  ArrowLeft,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  Layers,
  Tag,
  Wrench,
  Zap,
  Sparkles,
  Hammer,
  Paintbrush,
  Truck,
} from "lucide-react";
import SellerLayout from "../../components/provider/ProviderLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Hardcoded Main Categories
const MAIN_CATEGORIES = [
  { label: "Home Cleaning", value: "Home Cleaning", icon: "sparkles" },
  { label: "Plumbing", value: "Plumbing", icon: "wrench" },
  { label: "Electrical", value: "Electrical", icon: "zap" },
  { label: "Carpentry", value: "Carpentry", icon: "hammer" },
  { label: "Painting", value: "Painting", icon: "paintbrush" },
  { label: "Moving & Shifting", value: "Moving", icon: "truck" },
];

const ICON_MAP = {
  wrench: Wrench,
  zap: Zap,
  sparkles: Sparkles,
  hammer: Hammer,
  paintbrush: Paintbrush,
  truck: Truck,
  layers: Layers,
};

const DEFAULT_FORM_VALUES = {
  title: "",
  category: "Home Cleaning",
  subCategory: "",
  price: "",
  duration: "1–2 hrs",
  description: "",
  isActive: true,
};

function normalizeKey(str) {
  return String(str || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function getMainCategoryIconKey(categoryName) {
  const matched = MAIN_CATEGORIES.find(
    (c) => normalizeKey(c.value) === normalizeKey(categoryName),
  );
  return matched?.icon || "layers";
}

function ServiceCategoryIcon({ categoryName, className = "h-5 w-5" }) {
  const iconKey = getMainCategoryIconKey(categoryName);
  const IconComponent = ICON_MAP[iconKey] || Layers;
  return <IconComponent className={className} />;
}

function extractSubNames(rawSubs) {
  if (!Array.isArray(rawSubs)) return [];
  return rawSubs
    .filter((sub) => sub && sub.isActive !== false)
    .map((sub) => {
      if (typeof sub === "string") return sub.trim();
      return String(sub.name || sub.title || sub.label || "").trim();
    })
    .filter(Boolean);
}

function buildDynamicSubcategoryMap(rawList) {
  const map = {};
  for (const cat of MAIN_CATEGORIES) {
    map[normalizeKey(cat.value)] = [];
  }

  if (!Array.isArray(rawList)) return map;

  for (const item of rawList) {
    if (!item || item.isActive === false) continue;

    // 1) Agar document mein parentCategory field hai (e.g. { name: "AC Repair", parentCategory: "Electrical" })
    const parentKey = normalizeKey(
      item.parentCategory || item.category || item.categoryName,
    );
    const itemName = String(
      item.subCategoryName ||
        item.subcategoryName ||
        item.name ||
        item.title ||
        "",
    ).trim();

    if (parentKey && map[parentKey] && itemName) {
      map[parentKey] = Array.from(new Set([...map[parentKey], itemName]));
    }

    // 2) Agar category object ke andar nested subcategories array hai
    const nestedSubs = extractSubNames(
      item.subcategories || item.subCategories || item.subs,
    );
    const catKey = normalizeKey(item.name || item.title || item.category);
    if (catKey && map[catKey] && nestedSubs.length > 0) {
      map[catKey] = Array.from(new Set([...map[catKey], ...nestedSubs]));
    }
  }

  return map;
}

function normalizeService(srv, idx = 0) {
  return {
    id: srv._id || srv.id || `SRV-${idx + 1}`,
    title: srv.title || srv.name || "Untitled Service",
    category: srv.category || "Home Cleaning",
    subCategory: srv.subCategory || srv.subcategory || "",
    price: Number(srv.price) || 0,
    duration: srv.duration || "1–2 hrs",
    description: srv.description || "",
    isActive: typeof srv.isActive === "boolean" ? srv.isActive : true,
  };
}

const ProviderMyServices = () => {
  const [subCategoryMap, setSubCategoryMap] = useState(() =>
    buildDynamicSubcategoryMap([]),
  );
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: DEFAULT_FORM_VALUES,
  });

  const watchedCategory = watch("category");

  const availableSubcategories = useMemo(() => {
    return subCategoryMap[normalizeKey(watchedCategory)] || [];
  }, [subCategoryMap, watchedCategory]);

  const fetchDynamicSubcategories = useCallback(async (headers) => {
    const endpoints = [`${API_URL}/categories/get`];
    for (const url of endpoints) {
      try {
        const res = await axios.get(url, { headers });
        const rawList =
          res.data?.categories ||
          res.data?.subcategories ||
          res.data?.data ||
          (Array.isArray(res.data) ? res.data : []);
        setSubCategoryMap(buildDynamicSubcategoryMap(rawList));
        return;
      } catch {
        // Try next endpoint
      }
    }
  }, []);

  const fetchMyServices = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token) {
      setServices([]);
      setIsLoading(false);
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    setIsLoading(true);

    try {
      await fetchDynamicSubcategories(headers);

      const res = await axios.get(`${API_URL}/provider/services`, { headers });
      const list = res.data?.services || res.data?.data || res.data;
      setServices(
        Array.isArray(list)
          ? list.map((srv, idx) => normalizeService(srv, idx))
          : [],
      );
    } catch (err) {
      console.error("Error fetching provider services:", err);
      setServices([]);
      toast.error(
        err.response?.data?.message || "Failed to load services from server.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchDynamicSubcategories]);

  useEffect(() => {
    fetchMyServices();
  }, [fetchMyServices]);

  const openModal = () => {
    const defaultCat = MAIN_CATEGORIES[0].value;
    const defaultSubs = subCategoryMap[normalizeKey(defaultCat)] || [];

    reset({
      ...DEFAULT_FORM_VALUES,
      category: defaultCat,
      subCategory: defaultSubs[0] || "",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    reset(DEFAULT_FORM_VALUES);
  };

  const handleCategoryChange = (e) => {
    const nextCategory = e.target.value;
    setValue("category", nextCategory, { shouldValidate: true });

    const nextSubs = subCategoryMap[normalizeKey(nextCategory)] || [];
    setValue("subCategory", nextSubs[0] || "", { shouldValidate: true });
  };

  const onSubmitService = async (data) => {
    const trimmedTitle = data.title.trim();
    const trimmedDesc = (data.description || "").trim();
    const trimmedSubCat = (data.subCategory || "").trim();
    const numericPrice = Number(data.price);

    if (availableSubcategories.length > 0 && !trimmedSubCat) {
      setError("subCategory", {
        type: "manual",
        message: "Please select a subcategory.",
      });
      return;
    }

    const duplicate = services.some(
      (s) =>
        s.title.toLowerCase() === trimmedTitle.toLowerCase() &&
        normalizeKey(s.category) === normalizeKey(data.category) &&
        (s.subCategory || "").toLowerCase() === trimmedSubCat.toLowerCase(),
    );

    if (duplicate) {
      setError("title", {
        type: "manual",
        message:
          "You already have a service with this title in this category/subcategory.",
      });
      return;
    }

    const token = Cookies.get("token");
    if (!token) {
      toast.error("Please sign in again to add a service.");
      return;
    }

    const payload = {
      title: trimmedTitle,
      category: data.category,
      subCategory: trimmedSubCat,
      price: numericPrice,
      duration: (data.duration || "1–2 hrs").trim(),
      description: trimmedDesc,
      icon: getMainCategoryIconKey(data.category),
      isActive: Boolean(data.isActive),
    };

    try {
      const res = await axios.post(`${API_URL}/provider/create`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const apiSrv = res.data?.service || res.data?.data || res.data;
      const createdService = normalizeService(
        apiSrv?.title || apiSrv?.name ? apiSrv : payload,
      );

      setServices((prev) => [createdService, ...prev]);
      toast.success(`"${createdService.title}" added to your services!`);
      setIsModalOpen(false);
      reset(DEFAULT_FORM_VALUES);
    } catch (err) {
      const message =
        err.response?.data?.message || "Could not add service. Try again.";
      setError("root.serverError", {
        type: "server",
        message,
      });
      toast.error(message);
    }
  };

  const handleToggleStatus = async (service) => {
    const token = Cookies.get("token");
    if (!token) {
      toast.error("Please sign in again to update service status.");
      return;
    }

    const nextStatus = !service.isActive;
    const previousServices = services;

    setTogglingId(service.id);
    setServices((prev) =>
      prev.map((srv) =>
        srv.id === service.id ? { ...srv, isActive: nextStatus } : srv,
      ),
    );

    try {
      await axios.patch(
        `${API_URL}/provider/services/${service.id}`,
        { isActive: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      toast.info(`"${service.title}" ${nextStatus ? "enabled" : "disabled"}.`);
    } catch (err) {
      console.error("Error updating service status:", err);
      setServices(previousServices);
      toast.error(
        err.response?.data?.message || "Failed to update service status.",
      );
    } finally {
      setTogglingId(null);
    }
  };

  const filteredServices = services.filter((srv) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      srv.title.toLowerCase().includes(q) ||
      srv.category.toLowerCase().includes(q) ||
      (srv.subCategory || "").toLowerCase().includes(q) ||
      srv.description.toLowerCase().includes(q)
    );
  });

  const activeCount = services.filter((s) => s.isActive).length;

  return (
    <SellerLayout>
      <div className="space-y-8">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          {/* Header Section */}
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <Link
                to="/seller/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-700"
              >
                <ArrowLeft size={14} />
                Back to Provider Dashboard
              </Link>

              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-600">
                <BriefcaseBusiness size={16} />
                PROVIDER CATALOG
              </p>

              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                My Services
              </h1>

              <p className="mt-1.5 text-sm text-slate-500">
                Manage the services, pricing, and availability you offer to
                customers.
              </p>
            </div>

            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/25 transition-all hover:-translate-y-0.5 hover:bg-accent-400"
            >
              <Plus size={18} />
              Add Service
            </button>
          </section>

          {/* Summary & Search Bar */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="rounded-full bg-brand-50 px-3 py-1.5 text-brand-700">
                Total: {services.length}
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">
                Active: {activeCount}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600">
                Inactive: {services.length - activeCount}
              </span>
              {isLoading && (
                <span className="text-xs font-medium text-slate-400">
                  Loading from database...
                </span>
              )}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search my services..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>
          </section>

          {/* Services List / Grid */}
          <section>
            {isLoading && services.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                Loading your services...
              </div>
            ) : filteredServices.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <BriefcaseBusiness size={22} />
                </div>
                <h2 className="mt-3 text-base font-bold text-ink-900">
                  No services found
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {searchQuery
                    ? "Try a different search keyword or clear the filter."
                    : "You haven't added any services yet. Click 'Add Service' to create one."}
                </p>
                {!searchQuery && (
                  <button
                    type="button"
                    onClick={openModal}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
                  >
                    <Plus size={16} />
                    Add Service
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredServices.map((service) => {
                  const isBusy = togglingId === service.id;

                  return (
                    <div
                      key={service.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                            <ServiceCategoryIcon
                              categoryName={service.category}
                            />
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                              service.isActive
                                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                                : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                            }`}
                          >
                            {service.isActive ? (
                              <>
                                <CheckCircle2 size={13} />
                                Active
                              </>
                            ) : (
                              <>
                                <XCircle size={13} />
                                Inactive
                              </>
                            )}
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-brand-700">
                          <span className="inline-flex items-center gap-1">
                            <Layers size={13} />
                            {service.category}
                          </span>
                          {service.subCategory && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-brand-700">
                              <Tag size={11} />
                              {service.subCategory}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-1.5 text-lg font-bold text-ink-900">
                          {service.title}
                        </h3>

                        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                          {service.description || "No description provided."}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                          <span className="inline-flex items-center gap-1 text-ink-900">
                            <DollarSign size={14} className="text-brand-600" />
                            PKR {Number(service.price).toLocaleString()}
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-600">
                            <Clock size={14} className="text-brand-600" />
                            {service.duration}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                        <span className="text-xs font-medium text-slate-400">
                          ID: {service.id}
                        </span>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(service)}
                          className={`rounded-xl px-3.5 py-2 text-xs font-bold transition disabled:opacity-50 ${
                            service.isActive
                              ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                              : "bg-brand-600 text-white hover:bg-brand-700"
                          }`}
                        >
                          {isBusy
                            ? "Saving..."
                            : service.isActive
                              ? "Disable"
                              : "Enable"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Add Service Modal (React Hook Form) */}
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-service-title"
          >
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
                    <BriefcaseBusiness size={14} />
                    New Service
                  </span>
                  <h2
                    id="add-service-title"
                    className="mt-1 text-xl font-extrabold text-ink-900"
                  >
                    Add Service Offering
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>

              <form
                onSubmit={handleSubmit(onSubmitService)}
                noValidate
                className="mt-5 space-y-4"
              >
                {errors.root?.serverError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                    {errors.root.serverError.message}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="service-title"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                  >
                    Service Title *
                  </label>
                  <input
                    id="service-title"
                    type="text"
                    placeholder="e.g. Water Tank Cleaning, AC Servicing"
                    {...register("title", {
                      required: "Service title is required.",
                      minLength: {
                        value: 2,
                        message: "Title must be at least 2 characters.",
                      },
                      validate: (val) =>
                        val.trim().length > 0 || "Title cannot be empty.",
                    })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="service-category"
                      className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                    >
                      Category *
                    </label>
                    <div className="mt-1.5 flex items-center gap-2.5">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                        <ServiceCategoryIcon categoryName={watchedCategory} />
                      </div>
                      <select
                        id="service-category"
                        {...register("category", {
                          required: "Category is required.",
                          onChange: handleCategoryChange,
                        })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                      >
                        {MAIN_CATEGORIES.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="service-subcategory"
                      className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                    >
                      Subcategory {availableSubcategories.length > 0 ? "*" : ""}
                    </label>
                    <select
                      id="service-subcategory"
                      disabled={availableSubcategories.length === 0}
                      {...register("subCategory")}
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {availableSubcategories.length > 0 ? (
                        availableSubcategories.map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))
                      ) : (
                        <option value="">No subcategories in DB</option>
                      )}
                    </select>
                    {errors.subCategory && (
                      <p className="mt-1 text-xs font-semibold text-red-600">
                        {errors.subCategory.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="service-price"
                      className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                    >
                      Starting Price (PKR) *
                    </label>
                    <input
                      id="service-price"
                      type="number"
                      min="0"
                      step="50"
                      placeholder="e.g. 2500"
                      {...register("price", {
                        required: "Price is required.",
                        valueAsNumber: true,
                        min: {
                          value: 1,
                          message: "Enter a valid price greater than 0.",
                        },
                      })}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
                    />
                    {errors.price && (
                      <p className="mt-1 text-xs font-semibold text-red-600">
                        {errors.price.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="service-duration"
                      className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                    >
                      Estimated Duration
                    </label>
                    <input
                      id="service-duration"
                      type="text"
                      placeholder="e.g. 1–2 hrs, half day"
                      {...register("duration", {
                        maxLength: {
                          value: 50,
                          message: "Duration cannot exceed 50 characters.",
                        },
                      })}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
                    />
                    {errors.duration && (
                      <p className="mt-1 text-xs font-semibold text-red-600">
                        {errors.duration.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="service-description"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                  >
                    Description
                  </label>
                  <textarea
                    id="service-description"
                    rows={3}
                    placeholder="Describe what is included in this service..."
                    {...register("description", {
                      maxLength: {
                        value: 250,
                        message: "Description cannot exceed 250 characters.",
                      },
                    })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      {errors.description.message}
                    </p>
                  )}
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    {...register("isActive")}
                    className="h-4 w-4 rounded border-slate-300 accent-brand-600"
                  />
                  Active (available for customer bookings)
                </label>

                <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={isSubmitting}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 disabled:opacity-60"
                  >
                    <Plus size={16} />
                    {isSubmitting ? "Saving..." : "Save Service"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </SellerLayout>
  );
};

export default ProviderMyServices;
