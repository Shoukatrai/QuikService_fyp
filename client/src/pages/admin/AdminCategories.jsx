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

const ICON_OPTIONS = [
  { label: "Wrench (Plumbing)", value: "wrench", Icon: Wrench },
  { label: "Zap (Electrical)", value: "zap", Icon: Zap },
  { label: "Sparkles (Cleaning)", value: "sparkles", Icon: Sparkles },
  { label: "Hammer (Carpentry)", value: "hammer", Icon: Hammer },
  { label: "Paintbrush (Painting)", value: "paintbrush", Icon: Paintbrush },
  { label: "Truck (Moving)", value: "truck", Icon: Truck },
  { label: "Layers (General)", value: "layers", Icon: Layers },
];

const INITIAL_CATEGORIES = [
  {
    id: "CAT-101",
    name: "Plumbing",
    description:
      "Pipe repairs, leak fixing, sanitary fittings, and water tank work.",
    icon: "wrench",
    isActive: true,
  },
  {
    id: "CAT-102",
    name: "Electrical",
    description:
      "Wiring, switchboards, breaker panels, lights, and appliance setup.",
    icon: "zap",
    isActive: true,
  },
  {
    id: "CAT-103",
    name: "Home Cleaning",
    description:
      "Deep house cleaning, sofa/carpet care, and move-in/out sanitization.",
    icon: "sparkles",
    isActive: true,
  },
  {
    id: "CAT-104",
    name: "Carpentry",
    description: "Door locks, furniture repair, custom shelving, and woodwork.",
    icon: "hammer",
    isActive: false,
  },
];

const DEFAULT_FORM_VALUES = {
  name: "",
  icon: "wrench",
  description: "",
  isActive: true,
};

function CategoryIcon({ iconKey, className = "h-5 w-5" }) {
  const matched = ICON_OPTIONS.find((item) => item.value === iconKey);
  const IconComponent = matched ? matched.Icon : Layers;
  return <IconComponent className={className} />;
}

const AdminCategories = () => {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: DEFAULT_FORM_VALUES,
  });

  const selectedIcon = watch("icon");

  const getCategories = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token) return;

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/categories/get`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const apiCategories = res.data?.categories || res.data;
      if (Array.isArray(apiCategories)) {
        setCategories(
          apiCategories.map((cat) => ({
            id: cat._id || cat.id,
            name: cat.name,
            description: cat.description ?? "",
            icon: cat.icon || "layers",
            isActive: typeof cat.isActive === "boolean" ? cat.isActive : true,
          })),
        );
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
      // Backend error ya offline hone par INITIAL_CATEGORIES barkarar rahengi
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getCategories();
  }, [getCategories]);

  const openModal = () => {
    reset(DEFAULT_FORM_VALUES);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    reset(DEFAULT_FORM_VALUES);
  };

  const onSubmitCategory = async (data) => {
    const trimmedName = data.name.trim();
    const trimmedDesc = (data.description || "").trim();

    const duplicate = categories.some(
      (cat) => cat.name.toLowerCase() === trimmedName.toLowerCase(),
    );

    if (duplicate) {
      setError("name", {
        type: "manual",
        message: "A category with this name already exists.",
      });
      return;
    }

    const payload = {
      name: trimmedName,
      description: trimmedDesc,
      icon: data.icon,
      isActive: Boolean(data.isActive),
    };

    const token = Cookies.get("token");

    try {
      let createdCategory = {
        id: `CAT-${Date.now().toString().slice(-4)}`,
        ...payload,
      };

      if (token) {
        const res = await axios.post(`${API_URL}/categories/create`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const apiCat = res.data?.category || res.data;
        if (apiCat?.name) {
          createdCategory = {
            id: apiCat._id || apiCat.id || createdCategory.id,
            name: apiCat.name,
            description: apiCat.description ?? payload.description,
            icon: apiCat.icon || payload.icon,
            isActive:
              typeof apiCat.isActive === "boolean"
                ? apiCat.isActive
                : payload.isActive,
          };
        }
      }

      setCategories((prev) => [createdCategory, ...prev]);
      toast.success(`"${createdCategory.name}" category added!`);
      setIsModalOpen(false);
      reset(DEFAULT_FORM_VALUES);
    } catch (err) {
      const message =
        err.response?.data?.message || "Could not add category. Try again.";
      setError("root.serverError", {
        type: "server",
        message,
      });
      toast.error(message);
    }
  };

  const handleToggleStatus = async (category) => {
    const nextStatus = !category.isActive;
    const token = Cookies.get("token");

    // Optimistic UI update
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === category.id ? { ...cat, isActive: nextStatus } : cat,
      ),
    );

    if (token) {
      try {
        await axios.patch(
          `${API_URL}/categories/${category.id}`,
          { isActive: nextStatus },
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } catch (err) {
        console.error("Error updating category status:", err);
      }
    }

    toast.info(
      `"${category.name}" ${nextStatus ? "enabled" : "disabled"}.`,
    );
  };

  const filteredCategories = categories.filter((cat) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      cat.name.toLowerCase().includes(q) ||
      cat.description.toLowerCase().includes(q)
    );
  });

  const activeCount = categories.filter((c) => c.isActive).length;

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
              Service Categories
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Create, enable or disable service categories for customers and
              providers.
            </p>
          </div>

          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/25 transition-all hover:-translate-y-0.5 hover:bg-accent-400"
          >
            <Plus size={18} />
            Add Category
          </button>
        </section>

        {/* Summary & Search Bar */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="rounded-full bg-brand-50 px-3 py-1.5 text-brand-700">
              Total: {categories.length}
            </span>
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">
              Active: {activeCount}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600">
              Disabled: {categories.length - activeCount}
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
              placeholder="Search categories..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        {/* All Categories List / Grid */}
        <section>
          {filteredCategories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Layers size={22} />
              </div>
              <h2 className="mt-3 text-base font-bold text-ink-900">
                No categories found
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {searchQuery
                  ? "Try a different search keyword or clear the filter."
                  : "Click 'Add Category' to create your first service category."}
              </p>
              {!searchQuery && (
                <button
                  type="button"
                  onClick={openModal}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
                >
                  <Plus size={16} />
                  Add Category
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredCategories.map((category) => (
                <div
                  key={category.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                        <CategoryIcon iconKey={category.icon} />
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          category.isActive
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                        }`}
                      >
                        {category.isActive ? (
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

                    <h3 className="mt-4 text-lg font-bold text-ink-900">
                      {category.name}
                    </h3>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                      {category.description || "No description provided."}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-400">
                      ID: {category.id}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(category)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        category.isActive
                          ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          : "bg-brand-600 text-white hover:bg-brand-700"
                      }`}
                    >
                      {category.isActive ? "Disable" : "Enable"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Add Category Modal (React Hook Form) */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-category-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
                  <Layers size={14} />
                  New Category
                </span>
                <h2
                  id="add-category-title"
                  className="mt-1 text-xl font-extrabold text-ink-900"
                >
                  Add Service Category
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
              onSubmit={handleSubmit(onSubmitCategory)}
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
                  htmlFor="category-name"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Category Name *
                </label>
                <input
                  id="category-name"
                  type="text"
                  placeholder="e.g. AC Repair, Plumbing, Cleaning"
                  {...register("name", {
                    required: "Category name is required.",
                    minLength: {
                      value: 2,
                      message: "Category name must be at least 2 characters.",
                    },
                    validate: (val) =>
                      val.trim().length > 0 || "Category name cannot be empty.",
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
                  htmlFor="category-icon"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Icon
                </label>
                <div className="mt-1.5 flex items-center gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <CategoryIcon iconKey={selectedIcon} />
                  </div>
                  <select
                    id="category-icon"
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
                  htmlFor="category-description"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="category-description"
                  rows={3}
                  placeholder="Short description of services under this category..."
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
                  {isSubmitting ? "Saving..." : "Save Category"}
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