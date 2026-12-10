import React, { useEffect, useMemo, useRef, useState } from "react";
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
  Briefcase,
  ImagePlus,
  Trash2,
  Upload,
  Check,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";

const API_URL = import.meta.env.VITE_API_BASE_URL;
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const ICON_OPTIONS = [
  { label: "Wrench (Plumbing)", value: "wrench", Icon: Wrench },
  { label: "Zap (Electrical)", value: "zap", Icon: Zap },
  { label: "Sparkles (Cleaning)", value: "sparkles", Icon: Sparkles },
  { label: "Hammer (Carpentry)", value: "hammer", Icon: Hammer },
  { label: "Paintbrush (Painting)", value: "paintbrush", Icon: Paintbrush },
  { label: "Truck (Moving)", value: "truck", Icon: Truck },
  { label: "Layers (General)", value: "layers", Icon: Layers },
];

const DURATION_OPTIONS = [
  "30–60 mins",
  "1–2 hrs",
  "2–4 hrs",
  "Half Day",
  "Full Day",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

const INITIAL_VALUES = {
  title: "",
  category: "",
  price: "",
  duration: "1–2 hrs",
  description: "",
  icon: "layers",
  image: "",
};

const normalizeProviderCategories = (raw) => {
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const seen = new Set();

  return list
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (item && typeof item === "object") {
        return String(item.name || item.title || item.label || "").trim();
      }
      return "";
    })
    .filter((name) => {
      if (!name) return false;
      const key = name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};

const AddServiceModal = ({ isOpen, onClose, onSuccess }) => {
  const user = useSelector((state) => state.user?.user);
  const providerCategories = useMemo(
    () => normalizeProviderCategories(user?.category),
    [user?.category],
  );

  const [serverError, setServerError] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: INITIAL_VALUES,
  });

  const selectedIconValue = watch("icon");
  const watchedFields = watch(["title", "category", "price"]);

  useEffect(() => {
    if (serverError) {
      setServerError("");
    }
  }, [watchedFields[0], watchedFields[1], watchedFields[2]]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  useEffect(() => {
    if (!isOpen) return;

    reset({
      ...INITIAL_VALUES,
      category: providerCategories[0] || "",
    });
  }, [isOpen, providerCategories, reset]);

  if (!isOpen) return null;

  const SelectedIcon =
    ICON_OPTIONS.find((item) => item.value === selectedIconValue)?.Icon ||
    Layers;

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview("");
    setImageFile(null);
    setUploadedImageUrl("");
    setValue("image", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClose = () => {
    setServerError("");
    clearImage();
    reset(INITIAL_VALUES);
    onClose?.();
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("image", {
        type: "manual",
        message: "Only JPG, PNG, or WEBP images are allowed.",
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("image", {
        type: "manual",
        message: "Image size must be under 5MB.",
      });
      return;
    }

    clearErrors("image");
    if (imagePreview) URL.revokeObjectURL(imagePreview);

    setImageFile(file);
    setUploadedImageUrl("");
    setValue("image", "");
    setImagePreview(URL.createObjectURL(file));
  };

  const uploadImage = async (fileToUpload = imageFile) => {
    if (!fileToUpload) {
      setError("image", {
        type: "manual",
        message: "Please select an image first.",
      });
      return "";
    }

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      const msg =
        "Cloudinary cloud name or upload preset is missing in environment variables.";
      setError("image", { type: "manual", message: msg });
      toast.error(msg);
      return "";
    }

    try {
      setIsUploadingImage(true);
      clearErrors("image");

      const formData = new FormData();
      formData.append("file", fileToUpload);
      formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        formData,
      );

      const imageUrl = response.data?.secure_url || "";
      if (!imageUrl) {
        throw new Error("Cloudinary did not return a secure_url.");
      }

      setUploadedImageUrl(imageUrl);
      setValue("image", imageUrl, { shouldValidate: true });
      toast.success("Image uploaded to Cloudinary");
      return imageUrl;
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      const message =
        error.response?.data?.error?.message ||
        error.message ||
        "Failed to upload image to Cloudinary.";
      setError("image", { type: "manual", message });
      toast.error(message);
      return "";
    } finally {
      setIsUploadingImage(false);
    }
  };

  const onValidSubmit = async (values) => {
    let finalImageUrl = uploadedImageUrl || values.image?.trim() || "";

    if (!finalImageUrl) {
      if (!imageFile) {
        setError("image", {
          type: "manual",
          message: "Service image is required.",
        });
        return;
      }

      finalImageUrl = await uploadImage(imageFile);
      if (!finalImageUrl) return;
    }

    try {
      setServerError("");
      const token = Cookies.get("token");

      const payload = {
        title: values.title.trim(),
        category: values.category.trim(),
        price: Number(values.price),
        duration: values.duration?.trim() || "1–2 hrs",
        description: values.description?.trim() || "",
        icon: values.icon || "layers",
        image: finalImageUrl,
      };

      const response = await axios.post(`${API_URL}/services/create`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const createdService =
        response.data?.service || response.data?.data || payload;
      clearImage();
      reset(INITIAL_VALUES);
      await onSuccess?.(createdService);
      onClose?.();
    } catch (error) {
      console.error("Create service error:", error);
      toast.error(error.response?.data?.message || "Failed to add service");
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
              <Briefcase size={15} />
              Provider Services
            </span>

            <h2 className="mt-1 text-xl font-extrabold text-ink">
              Add New Service
            </h2>

            <p className="mt-1 text-sm text-muted">
              Publish a new service offering for customers to book.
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

          {/* Service Image Picker */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-ink">
              Service Image *
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />

            {imagePreview ? (
              <div className="mt-1.5 space-y-2">
                <div className="relative overflow-hidden rounded-xl border border-line bg-surface-alt">
                  <img
                    src={imagePreview}
                    alt="Service preview"
                    className="h-44 w-full object-cover"
                  />

                  <div className="flex items-center justify-between gap-2 border-t border-line bg-surface px-3.5 py-2">
                    <span className="truncate text-xs font-medium text-muted">
                      {imageFile?.name}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-lg px-2.5 py-1 text-xs font-semibold text-brand-600 transition hover:bg-brand-500/15 dark:text-brand-300 cursor-pointer"
                      >
                        Change
                      </button>

                      <button
                        type="button"
                        onClick={clearImage}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/15 dark:text-rose-400 cursor-pointer"
                      >
                        <Trash2 size={13} />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>

                {/* Upload button below preview */}
                <button
                  type="button"
                  disabled={isUploadingImage || Boolean(uploadedImageUrl)}
                  onClick={() => uploadImage()}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed cursor-pointer ${
                    uploadedImageUrl
                      ? "bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400"
                      : "bg-brand-500 text-white shadow-sm shadow-brand-600/20 hover:bg-brand-600 disabled:opacity-60"
                  }`}
                >
                  {uploadedImageUrl ? (
                    <>
                      <Check size={14} />
                      Uploaded to Cloudinary
                    </>
                  ) : (
                    <>
                      <Upload size={14} />
                      {isUploadingImage ? "Uploading Image..." : "Upload Image"}
                    </>
                  )}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1.5 flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line bg-surface-alt px-4 py-6 text-center transition hover:border-brand-500 hover:bg-brand-500/10 cursor-pointer"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300">
                  <ImagePlus size={22} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Click to select service image
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    PNG, JPG, or WEBP (max 5MB)
                  </p>
                </div>
              </button>
            )}

            {errors.image && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.image.message}
              </p>
            )}
          </div>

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

          {/* Category (Provider's own categories from Redux) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-ink">
              Category *
            </label>

            <select
              disabled={providerCategories.length === 0}
              {...register("category", {
                required: "Please select one of your categories.",
              })}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface-alt px-3.5 py-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {providerCategories.length === 0 ? (
                <option value="" className="bg-surface text-muted">
                  No categories added in your profile yet
                </option>
              ) : (
                <>
                  <option value="" className="bg-surface text-muted">
                    Select a category
                  </option>
                  {providerCategories.map((catName) => (
                    <option
                      key={catName}
                      value={catName}
                      className="bg-surface text-ink"
                    >
                      {catName}
                    </option>
                  ))}
                </>
              )}
            </select>

            {providerCategories.length === 0 && (
              <p className="mt-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                Pehle apni profile mein expertise categories add karein, phir
                unhi categories mein service upload kar sakenge.
              </p>
            )}

            {errors.category && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.category.message}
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

          {/* Icon */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-ink">
              Service Icon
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
              disabled={isSubmitting || isUploadingImage}
              className="rounded-xl border border-line bg-surface-alt px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                isSubmitting ||
                isUploadingImage ||
                providerCategories.length === 0
              }
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <Plus size={16} />
              {isSubmitting ? "Saving..." : "Save Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddServiceModal;
