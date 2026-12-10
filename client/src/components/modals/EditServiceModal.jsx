import React, { useEffect, useState } from "react";
import { Pencil, Save, X } from "lucide-react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const DURATION_OPTIONS = [
  "30–60 mins",
  "1–2 hrs",
  "2–4 hrs",
  "Half Day",
  "Full Day",
];

const EditServiceModal = ({ isOpen, service, onClose, onSuccess }) => {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: "",
      price: "",
      duration: "1–2 hrs",
      description: "",
    },
  });

  const watchedFields = watch(["title", "price", "duration", "description"]);

  useEffect(() => {
    if (serverError) {
      setServerError("");
    }
  }, [watchedFields[0], watchedFields[1], watchedFields[2], watchedFields[3]]);

  useEffect(() => {
    if (isOpen && service) {
      setServerError("");
      reset({
        title: service.title || "",
        price: service.price ?? "",
        duration: service.duration || "1–2 hrs",
        description: service.description || "",
      });
    }
  }, [isOpen, service, reset]);

  if (!isOpen || !service) return null;

  const serviceId = service._id || service.id;

  const handleClose = () => {
    setServerError("");
    reset();
    onClose?.();
  };

  const onValidSubmit = async (values) => {
    try {
      setServerError("");
      const token = Cookies.get("token");

      const payload = {
        title: values.title.trim(),
        price: Number(values.price),
        duration: values.duration?.trim() || "1–2 hrs",
        description: values.description?.trim() || "",
      };

      const response = await axios.patch(
        `${API_URL}/services/update/${serviceId}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const updatedService = response.data?.service ||
        response.data?.data || {
          ...service,
          ...payload,
        };

      toast.success(response.data?.message || "Service updated successfully");
      await onSuccess?.(updatedService);
      onClose?.();
    } catch (error) {
      console.error("Update service error:", error);
      const message =
        error.response?.data?.message ||
        "Failed to update service. Please try again.";
      setServerError(message);
      toast.error(message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl shadow-navy-950/20 dark:shadow-navy-950/70"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-line pb-4">
          <div>
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-500 dark:text-brand-400">
              <Pencil size={14} />
              Provider Services
            </span>

            <h2 className="mt-1 text-xl font-extrabold text-ink">
              Edit Service
            </h2>

            <p className="mt-1 text-sm text-muted">
              Update service title, pricing, duration, or description.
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
          onSubmit={handleSubmit(onValidSubmit)}
          noValidate
          className="mt-5 space-y-4"
        >
          {serverError && (
            <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {serverError}
            </p>
          )}

          {/* Service Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-ink">
              Service Title *
            </label>

            <input
              type="text"
              placeholder="e.g. Emergency Pipe Leak Repair"
              {...register("title", {
                required: "Service title is required.",
                validate: (value) =>
                  value.trim().length >= 2 ||
                  "Title must be at least 2 characters.",
              })}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface-alt px-3.5 py-3 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />

            {errors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Price & Duration */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-ink">
                Price *
              </label>

              <input
                type="number"
                step="any"
                min="1"
                placeholder="e.g. 1500"
                {...register("price", {
                  required: "Price is required.",
                  valueAsNumber: true,
                  validate: (value) =>
                    (!Number.isNaN(value) && value >= 1) ||
                    "Price must be greater than 0.",
                })}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface-alt px-3.5 py-3 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />

              {errors.price && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-ink">
                Estimated Duration
              </label>

              <select
                {...register("duration")}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface-alt px-3.5 py-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              >
                {DURATION_OPTIONS.map((dur) => (
                  <option key={dur} value={dur} className="bg-surface text-ink">
                    {dur}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-ink">
              Description
            </label>

            <textarea
              rows={3}
              placeholder="Describe what's included in this service..."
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
              className="rounded-xl border border-line bg-surface-alt px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <Save size={16} />
              {isSubmitting ? "Updating..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditServiceModal;
