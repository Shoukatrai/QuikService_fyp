import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  Layers,
  Plus,
  Search,
  ArrowLeft,
  X,
  CheckCircle2,
  XCircle,
  Tag,
  Wrench,
  Zap,
  Sparkles,
  Hammer,
  Paintbrush,
  Truck,
} from "lucide-react";

import AdminLayout from "../../components/admin/AdminLayout";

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

const ICON_OPTIONS = [
  { label: "Wrench (Plumbing)", value: "wrench", Icon: Wrench },
  { label: "Zap (Electrical)", value: "zap", Icon: Zap },
  { label: "Sparkles (Cleaning)", value: "sparkles", Icon: Sparkles },
  { label: "Hammer (Carpentry)", value: "hammer", Icon: Hammer },
  { label: "Paintbrush (Painting)", value: "paintbrush", Icon: Paintbrush },
  { label: "Truck (Moving)", value: "truck", Icon: Truck },
  { label: "Layers (General)", value: "layers", Icon: Layers },
];

const DEFAULT_FORM_VALUES = {
  name: "",
  parentCategory: "Home Cleaning",
  icon: "sparkles",
  description: "",
  isActive: true,
};

function normalizeKey(str) {
  return String(str || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function getIconForMainCategory(parentCategory) {
  const matched = MAIN_CATEGORIES.find(
    (c) => normalizeKey(c.value) === normalizeKey(parentCategory),
  );
  return matched?.icon || "layers";
}

function CategoryIcon({ iconKey, className = "h-5 w-5" }) {
  const matched = ICON_OPTIONS.find((item) => item.value === iconKey);
  const IconComponent = matched ? matched.Icon : Layers;
  return <IconComponent className={className} />;
}

function normalizeSubcategory(cat, idx = 0) {
  const parentCategory = cat.parentCategory || cat.category || "Home Cleaning";

  return {
    id: cat._id || cat.id || `SUB-${idx + 1}`,
    name: cat.name,
    parentCategory,
    description: cat.description ?? "",
    icon: cat.icon || getIconForMainCategory(parentCategory),
    isActive: typeof cat.isActive === "boolean" ? cat.isActive : true,
  };
}

const AdminCategories = () => {
  const [subcategories, setSubcategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMainFilter, setSelectedMainFilter] = useState("all");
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

  const selectedIcon = watch("icon");
  const watchedParentCategory = watch("parentCategory");

  const getSubcategories = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/categories/get`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const apiCategories =
        res.data?.categories ||
        res.data?.subcategories ||
        res.data?.data ||
        res.data;

      if (Array.isArray(apiCategories)) {
        setSubcategories(
          apiCategories.map((cat, idx) => normalizeSubcategory(cat, idx)),
        );
      } else {
        setSubcategories([]);
      }
    } catch (err) {
      console.error("Error fetching subcategories:", err);
      toast.error(
        err.response?.data?.message || "Failed to load subcategories.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getSubcategories();
  }, [getSubcategories]);

  const openModal = () => {
    const initialParent =
      selectedMainFilter !== "all"
        ? selectedMainFilter
        : MAIN_CATEGORIES[0].value;

    reset({
      ...DEFAULT_FORM_VALUES,
      parentCategory: initialParent,
      icon: getIconForMainCategory(initialParent),
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    reset(DEFAULT_FORM_VALUES);
  };

  const handleParentCategoryChange = (e) => {
    const nextParent = e.target.value;
    setValue("parentCategory", nextParent, { shouldValidate: true });
    setValue("icon", getIconForMainCategory(nextParent));
  };

  const onSubmitSubcategory = async (data) => {
    const trimmedName = data.name.trim();
    const trimmedDesc = (data.description || "").trim();
    const parentCategory = data.parentCategory;

    const duplicate = subcategories.some(
      (cat) =>
        normalizeKey(cat.parentCategory) === normalizeKey(parentCategory) &&
        cat.name.toLowerCase() === trimmedName.toLowerCase(),
    );

    if (duplicate) {
      setError("name", {
        type: "manual",
        message: `"${trimmedName}" already exists under ${parentCategory}.`,
      });
      return;
    }

    const token = Cookies.get("token");
    if (!token) {
      toast.error("Please sign in again to create a subcategory.");
      return;
    }

    const payload = {
      name: trimmedName,
      parentCategory,
      description: trimmedDesc,
      icon: data.icon,
      isActive: Boolean(data.isActive),
    };

    try {
      const res = await axios.post(`${API_URL}/categories/create`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const apiCat = res.data?.category || res.data?.data || res.data;
      const createdSub = normalizeSubcategory(apiCat?.name ? apiCat : payload);

      setSubcategories((prev) => [createdSub, ...prev]);
      toast.success(
        `"${createdSub.name}" added under ${createdSub.parentCategory}!`,
      );
      setIsModalOpen(false);
      reset(DEFAULT_FORM_VALUES);
    } catch (err) {
      const message =
        err.response?.data?.message || "Could not add subcategory. Try again.";
      setError("root.serverError", {
        type: "server",
        message,
      });
      toast.error(message);
    }
  };

  const handleToggleStatus = async (sub) => {
    const nextStatus = !sub.isActive;
    const token = Cookies.get("token");
    const previousList = subcategories;

    setSubcategories((prev) =>
      prev.map((cat) =>
        cat.id === sub.id ? { ...cat, isActive: nextStatus } : cat,
      ),
    );

    if (token) {
      try {
        await axios.patch(
          `${API_URL}/categories/${sub.id}`,
          { isActive: nextStatus },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        toast.info(`"${sub.name}" ${nextStatus ? "enabled" : "disabled"}.`);
      } catch (err) {
        console.error("Error updating subcategory status:", err);
        setSubcategories(previousList);
        toast.error(
          err.response?.data?.message || "Failed to update subcategory status.",
        );
      }
    }
  };

  const filteredSubcategories = subcategories.filter((sub) => {
    const matchesMain =
      selectedMainFilter === "all" ||
      normalizeKey(sub.parentCategory) === normalizeKey(selectedMainFilter);

    if (!matchesMain) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    return (
      sub.name.toLowerCase().includes(q) ||
      sub.parentCategory.toLowerCase().includes(q) ||
      sub.description.toLowerCase().includes(q)
    );
  });

  const activeCount = subcategories.filter((c) => c.isActive).length;

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header Section */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-700"
            >
              <ArrowLeft size={14} />
              Back to Admin Overview
            </Link>

            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-600">
              <Layers size={16} />
              SERVICE CATALOG
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Service Subcategories
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Main categories are fixed; manage dynamic subcategories for
              customers and providers.
            </p>
          </div>

          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/25 transition-all hover:-translate-y-0.5 hover:bg-accent-400"
          >
            <Plus size={18} />
            Add Subcategory
          </button>
        </section>

        {/* Main Category Filter Tabs */}
        <section className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedMainFilter("all")}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              selectedMainFilter === "all"
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            All Main Categories ({subcategories.length})
          </button>

          {MAIN_CATEGORIES.map((mainCat) => {
            const isSelected =
              normalizeKey(selectedMainFilter) === normalizeKey(mainCat.value);
            const count = subcategories.filter(
              (s) =>
                normalizeKey(s.parentCategory) === normalizeKey(mainCat.value),
            ).length;

            return (
              <button
                key={mainCat.value}
                type="button"
                onClick={() => setSelectedMainFilter(mainCat.value)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  isSelected
                    ? "bg-brand-600 text-white shadow-sm"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                {mainCat.label} ({count})
              </button>
            );
          })}
        </section>

        {/* Summary & Search Bar */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="rounded-full bg-brand-50 px-3 py-1.5 text-brand-700">
              Showing: {filteredSubcategories.length}
            </span>
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">
              Active: {activeCount}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600">
              Disabled: {subcategories.length - activeCount}
            </span>
            {isLoading && (
              <span className="text-xs font-medium text-slate-400">
                Syncing...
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
              placeholder="Search subcategories..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        {/* Subcategories Grid */}
        <section>
          {isLoading && subcategories.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading subcategories...
            </div>
          ) : filteredSubcategories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Layers size={22} />
              </div>
              <h2 className="mt-3 text-base font-bold text-ink-900">
                No subcategories found
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {searchQuery || selectedMainFilter !== "all"
                  ? "Try clearing your search or switching main category filter."
                  : "Click 'Add Subcategory' to create your first subcategory."}
              </p>
              {!searchQuery && (
                <button
                  type="button"
                  onClick={openModal}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
                >
                  <Plus size={16} />
                  Add Subcategory
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredSubcategories.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                        <CategoryIcon iconKey={sub.icon} />
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          sub.isActive
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                        }`}
                      >
                        {sub.isActive ? (
                          <>
                            <CheckCircle2 size={13} />
                            Active
                          </>
                        ) : (
                          <>
                            <XCircle size={13} />
                            Disabled
                          </>
                        )}
                      </span>
                    </div>

                    <div className="mt-4 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                      <Tag size={11} />
                      {sub.parentCategory}
                    </div>

                    <h3 className="mt-2 text-lg font-bold text-ink-900">
                      {sub.name}
                    </h3>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                      {sub.description || "No description provided."}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-400">
                      ID: {sub.id}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(sub)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        sub.isActive
                          ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          : "bg-brand-600 text-white hover:bg-brand-700"
                      }`}
                    >
                      {sub.isActive ? "Disable" : "Enable"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Add Subcategory Modal (React Hook Form) */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-subcategory-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
                  <Layers size={14} />
                  New Subcategory
                </span>
                <h2
                  id="add-subcategory-title"
                  className="mt-1 text-xl font-extrabold text-ink-900"
                >
                  Add Service Subcategory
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
              onSubmit={handleSubmit(onSubmitSubcategory)}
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
                  htmlFor="parent-category"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Main Category *
                </label>
                <select
                  id="parent-category"
                  {...register("parentCategory", {
                    required: "Main category is required.",
                    onChange: handleParentCategoryChange,
                  })}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                >
                  {MAIN_CATEGORIES.map((mainCat) => (
                    <option key={mainCat.value} value={mainCat.value}>
                      {mainCat.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-slate-400">
                  Selected main category: {watchedParentCategory}
                </p>
              </div>

              <div>
                <label
                  htmlFor="subcategory-name"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Subcategory Name *
                </label>
                <input
                  id="subcategory-name"
                  type="text"
                  placeholder="e.g. Water Tank Cleaning, AC Servicing"
                  {...register("name", {
                    required: "Subcategory name is required.",
                    minLength: {
                      value: 2,
                      message:
                        "Subcategory name must be at least 2 characters.",
                    },
                    validate: (val) =>
                      val.trim().length > 0 ||
                      "Subcategory name cannot be empty.",
                  })}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="subcategory-icon"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Icon
                </label>
                <div className="mt-1.5 flex items-center gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <CategoryIcon iconKey={selectedIcon} />
                  </div>
                  <select
                    id="subcategory-icon"
                    {...register("icon")}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="subcategory-description"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="subcategory-description"
                  rows={3}
                  placeholder="Short description of this subcategory..."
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
                Active (visible to customers &amp; providers)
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
                  {isSubmitting ? "Saving..." : "Save Subcategory"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCategories;
