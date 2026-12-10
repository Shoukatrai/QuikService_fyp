import React, { useEffect, useState } from "react";
import {
  Layers,
  Plus,
  X,
  Wrench,
  Zap,
  Sparkles,
  Hammer,
  Paintbrush,
  Truck,
} from "lucide-react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";

const API_URL = import.meta.env.VITE_API_BASE_URL;

const ICON_OPTIONS = [
  { label: "Wrench (Plumbing)", value: "wrench", Icon: Wrench },
  { label: "Zap (Electrical)", value: "zap", Icon: Zap },
  { label: "Sparkles (Cleaning)", value: "sparkles", Icon: Sparkles },
  { label: "Hammer (Carpentry)", value: "hammer", Icon: Hammer },
  { label: "Paintbrush (Painting)", value: "paintbrush", Icon: Paintbrush },
  { label: "Truck (Moving)", value: "truck", Icon: Truck },
  { label: "Layers (General)", value: "layers", Icon: Layers },
];

const INITIAL_VALUES = {
  name: "",
  description: "",
  icon: "layers",
};

const AddCategoryModal = ({ isOpen, onClose, getAllCategories }) => {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit: rhfHandleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: INITIAL_VALUES,
  });

  const nameValue = watch("name");
  const selectedIconValue = watch("icon");

  useEffect(() => {
    if (serverError && nameValue) {
      setServerError("");
    }
  }, [nameValue, serverError]);

  if (!isOpen) return null;

  const SelectedIcon =
    ICON_OPTIONS.find((item) => item.value === selectedIconValue)?.Icon ||
    Layers;

  const handleClose = () => {
    setServerError("");
    reset(INITIAL_VALUES);
    onClose?.();
  };

  const onValidSubmit = async (values) => {
    try {
      setServerError("");

      const token = Cookies.get("token");
      const payload = {
        name: values.name.trim(),
        description: values.description?.trim() || "",
        icon: values.icon || "layers",
        isActive: true,
      };

      await axios.post(`${API_URL}/categories/create`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success("Category Created!");
      reset(INITIAL_VALUES);
      await getAllCategories?.();
      onClose?.();
    } catch (err) {
      console.error("Create category error:", err);
      setServerError(
        err.response?.data?.message ||
          "Failed to create category. Please try again.",
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-line bg-surface p-6 shadow-2xl shadow-navy-950/20 dark:shadow-navy-950/70"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-line pb-4">
          <div>
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-500 dark:text-brand-400">
              <Layers size={15} />
              Service Catalog
            </span>

            <h2 className="mt-1 text-xl font-extrabold text-ink">
              Add New Category
            </h2>

            <p className="mt-1 text-sm text-muted">
              Create a new main service category.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-muted transition hover:bg-surface-alt hover:text-ink cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={rhfHandleSubmit(onValidSubmit)}
          noValidate
          className="mt-5 space-y-4"
        >
          {serverError && (
            <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {serverError}
            </p>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-ink">
              Category Name *
            </label>

            <input
              type="text"
              placeholder="e.g. Home Maintenance"
              {...register("name", {
                required: "Category name is required.",
                validate: (value) =>
                  value.trim().length > 0 || "Category name is required.",
              })}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface-alt px-3.5 py-3 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />

            {errors.name && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-ink">
              Category Icon
            </label>

            <div className="mt-1.5 flex items-center gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300">
                <SelectedIcon size={22} />
              </div>

              <select
                {...register("icon")}
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className="bg-surface text-ink"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-ink">
              Description
            </label>

            <textarea
              rows={3}
              placeholder="Write a short category description..."
              {...register("description")}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface-alt px-3.5 py-3 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="rounded-xl border border-line bg-surface-alt px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-500 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <Plus size={16} />
              {isSubmitting ? "Saving..." : "Save Category"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCategoryModal;
