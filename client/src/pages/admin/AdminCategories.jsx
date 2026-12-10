import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  Layers,
  Plus,
  Search,
  ArrowLeft,
  Wrench,
  Zap,
  Sparkles,
  Hammer,
  Paintbrush,
  Truck,
} from "lucide-react";

import AdminLayout from "../../components/admin/AdminLayout";
import AddCategoryModal from "../../components/modals/AddCategoryModal";
import CategoryCard from "../../components/admin/CategoryCard";

const API_URL = import.meta.env.VITE_API_BASE_URL;

const ICONS = {
  layers: Layers,
  wrench: Wrench,
  zap: Zap,
  sparkles: Sparkles,
  hammer: Hammer,
  paintbrush: Paintbrush,
  truck: Truck,
};

const STATUS_FILTERS = [
  { value: "all", label: "All Categories" },
  { value: "active", label: "Active" },
  { value: "disabled", label: "Disabled" },
];

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const getAllCategories = useCallback(async () => {
    try {
      setIsLoading(true);

      const token = Cookies.get("token");
      const response = await axios.get(`${API_URL}/categories/get`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const categoryData = Array.isArray(response.data?.categories)
        ? response.data.categories
        : [];

      setCategories(
        categoryData.map((category) => ({
          ...category,
          isActive: category.isActive ?? true,
        })),
      );
    } catch (error) {
      console.error("Get categories error:", error);
      toast.error(
        error.response?.data?.message || "Failed to fetch categories",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getAllCategories();
  }, [getAllCategories, refresh]);

  const handleCategorySubmit = (createdCategory) => {
    const normalizedCategory = {
      ...createdCategory,
      isActive: createdCategory.isActive ?? true,
      _id: createdCategory._id || `temp-${Date.now()}`,
    };

    setCategories((prev) => [normalizedCategory, ...prev]);
    setIsModalOpen(false);
    toast.success("Category added successfully!");
  };

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesSearch =
        !query ||
        category.name?.toLowerCase().includes(query) ||
        category.description?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && category.isActive) ||
        (statusFilter === "disabled" && !category.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [categories, searchQuery, statusFilter]);

  const { activeCount, disabledCount } = useMemo(() => {
    const active = categories.filter((category) => category.isActive).length;
    return {
      activeCount: active,
      disabledCount: categories.length - active,
    };
  }, [categories]);

  const getFilterCount = (value) => {
    if (value === "active") return activeCount;
    if (value === "disabled") return disabledCount;
    return categories.length;
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header Section */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-brand-500"
            >
              <ArrowLeft size={14} />
              Back to Admin Overview
            </Link>

            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-500 dark:text-brand-400">
              <Layers size={16} />
              SERVICE CATALOG
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Service Categories
            </h1>

            <p className="mt-1.5 text-sm text-muted">
              Manage your main service categories.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-600 cursor-pointer"
          >
            <Plus size={18} />
            Add Category
          </button>
        </section>

        {/* Status Filter Tabs */}
        <section className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                statusFilter === filter.value
                  ? "bg-brand-500 text-white shadow-sm shadow-brand-600/20"
                  : "bg-surface text-muted ring-1 ring-line hover:bg-surface-alt hover:text-ink"
              }`}
            >
              {filter.label} ({getFilterCount(filter.value)})
            </button>
          ))}
        </section>

        {/* Stats & Search Bar */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors sm:flex-row sm:items-center sm:p-5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="rounded-full bg-brand-500/15 px-3 py-1.5 text-brand-600 dark:text-brand-300">
              Showing: {filteredCategories.length}
            </span>

            <span className="rounded-full bg-emerald-500/15 px-3 py-1.5 text-emerald-600 dark:text-emerald-400">
              Active: {activeCount}
            </span>

            <span className="rounded-full bg-surface-alt px-3 py-1.5 text-muted ring-1 ring-line">
              Disabled: {disabledCount}
            </span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search categories..."
              className="w-full rounded-xl border border-line bg-surface-alt py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />
          </div>
        </section>

        {/* Categories Grid / States */}
        <section>
          {isLoading ? (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-muted">
              Loading categories...
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-500 dark:text-brand-300">
                <Layers size={22} />
              </div>

              <h2 className="mt-3 text-base font-bold text-ink">
                No categories found
              </h2>

              <p className="mt-1 text-sm text-muted">
                Try another search or add a new category.
              </p>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
              >
                <Plus size={16} />
                Add Category
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredCategories.map((category, index) => {
                const Icon = ICONS[category.icon] || Layers;

                return (
                  <CategoryCard
                    setRefresh={setRefresh}
                    refresh={refresh}
                    key={category._id || category.id || index}
                    category={category}
                    icon={Icon}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>

      <AddCategoryModal
        getAllCategories={getAllCategories}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCategorySubmit}
      />
    </AdminLayout>
  );
};

export default AdminCategories;
