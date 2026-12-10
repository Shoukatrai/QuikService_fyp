import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  UserRound,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  Clock,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Camera,
  Save,
  CheckCircle2,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import SellerLayout from "../../components/provider/ProviderLayout";
import { setUser } from "../../redux/slices/userSlice";

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

const SERVICE_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "AC & Appliance Repair",
  "Home Cleaning",
  "Carpentry",
  "Painting",
  "IT & Computer Support",
  "Moving & Shifting",
];

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "P";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const normalizeCategories = (u) => {
  const raw = Array.isArray(u?.category)
    ? u.category
    : u?.primaryCategory
      ? [u.primaryCategory]
      : u?.category
        ? [u.category]
        : [];

  const seen = new Set();
  return raw
    .map((item) => String(item || "").trim())
    .filter((val) => {
      if (!val) return false;
      const key = val.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};

const mapUserToFormValues = (u) => ({
  name: u?.name || "",
  phone: u?.phone || "",
  avatar: u?.avatar || "",
  category: normalizeCategories(u),
  serviceArea: u?.serviceArea || "",
  experienceYears: u?.experienceYears ?? "",
  bio: u?.bio || "",
});

const ProviderProfile = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user?.user);

  const [imgError, setImgError] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [localPreview, setLocalPreview] = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: mapUserToFormValues(user),
  });

  const watchedAvatar = watch("avatar");
  const watchedName = watch("name");
  const watchedCategories = watch("category") || [];
  const watchedArea = watch("serviceArea");
  const watchedBio = watch("bio") || "";

  useEffect(() => {
    if (user) {
      reset(mapUserToFormValues(user));
    }
  }, [user, reset]);

  useEffect(() => {
    setImgError(false);
  }, [watchedAvatar, localPreview]);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const status = String(
    user?.verificationStatus || (user?.isVerified ? "approved" : "incomplete"),
  ).toLowerCase();

  const isVerified = Boolean(user?.isVerified || status === "approved");

  const handleAddCategory = (rawCategory) => {
    const clean = String(rawCategory || "").trim();
    if (!clean) return;

    const alreadyExists = watchedCategories.some(
      (item) => item.toLowerCase() === clean.toLowerCase(),
    );

    if (alreadyExists) {
      toast.info(`"${clean}" pehle se added hai.`);
      setCategoryInput("");
      return;
    }

    setValue("category", [...watchedCategories, clean], {
      shouldDirty: true,
      shouldValidate: true,
    });
    setCategoryInput("");
  };

  const handleRemoveCategory = (categoryToRemove) => {
    setValue(
      "category",
      watchedCategories.filter(
        (item) => item.toLowerCase() !== categoryToRemove.toLowerCase(),
      ),
      { shouldDirty: true, shouldValidate: true },
    );
  };

  const uploadProfileImage = async (fileToUpload) => {
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      toast.error(
        "Cloudinary cloud name ya upload preset .env mein missing hai.",
      );
      return "";
    }

    try {
      setIsUploadingAvatar(true);

      const formData = new FormData();
      formData.append("file", fileToUpload);
      formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        formData,
      );

      const imageUrl = response.data?.secure_url || "";
      if (!imageUrl) {
        throw new Error("Cloudinary ne secure_url return nahi kiya.");
      }

      setValue("avatar", imageUrl, { shouldDirty: true, shouldValidate: true });
      toast.success("Profile photo upload ho gayi hai.");
      return imageUrl;
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      toast.error(
        error.response?.data?.error?.message ||
          error.message ||
          "Image upload karne mein masla aaya.",
      );
      return "";
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleAvatarFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Sirf JPG, PNG, ya WEBP image select karein.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("Image ka size 5 MB se kam rakhein.");
      return;
    }

    if (localPreview) URL.revokeObjectURL(localPreview);
    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);

    const uploadedUrl = await uploadProfileImage(file);
    if (uploadedUrl) {
      URL.revokeObjectURL(previewUrl);
      setLocalPreview("");
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onValidSubmit = async (values) => {
    if (isUploadingAvatar) {
      toast.info("Wait for image upload!");
      return;
    }

    try {
      const token = Cookies.get("token") || localStorage.getItem("token");
      const cleanCategories = Array.isArray(values.category)
        ? values.category
        : [];

      const payload = {
        name: values.name.trim(),
        phone: values.phone?.trim() || "",
        avatar: values.avatar?.trim() || "",
        category: cleanCategories,
        serviceArea: values.serviceArea?.trim() || "",
        experienceYears: Number(values.experienceYears) || 0,
        bio: values.bio?.trim() || "",
      };
      console.log("profile payload", payload);

      const { data } = await axios.put(
        `${API_URL}/providers/profile`,
        payload,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        },
      );

      console.log("profile data", data);

      const updatedUser = data?.user || {
        ...user,
        ...payload,
      };

      dispatch(setUser(updatedUser));
      reset(mapUserToFormValues(updatedUser));

      toast.success("Provider profile updated.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Profile update karne mein masla aaya.",
      );
      console.log(err.message);
    }
  };

  const availableSuggestions = SERVICE_CATEGORIES.filter(
    (cat) =>
      !watchedCategories.some(
        (existing) => existing.toLowerCase() === cat.toLowerCase(),
      ),
  );

  const activeAvatarSrc = localPreview || watchedAvatar;

  return (
    <SellerLayout>
      <div className="space-y-6">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm transition-colors">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                {activeAvatarSrc && !imgError ? (
                  <img
                    src={activeAvatarSrc}
                    alt={watchedName || "Provider"}
                    onError={() => setImgError(true)}
                    className={`h-20 w-20 rounded-2xl object-cover ring-4 ring-brand-500/20 transition ${
                      isUploadingAvatar ? "opacity-60" : ""
                    }`}
                  />
                ) : (
                  <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-2xl font-extrabold text-white shadow-lg shadow-brand-600/25">
                    {getInitials(watchedName || user?.name)}
                  </div>
                )}

                {isUploadingAvatar && (
                  <div className="absolute inset-0 grid place-items-center rounded-2xl bg-navy-950/60 text-white backdrop-blur-xs">
                    <Loader2 size={20} className="animate-spin" />
                  </div>
                )}

                <label
                  title="Change avatar"
                  className="absolute -bottom-1.5 -right-1.5 grid h-8 w-8 cursor-pointer place-items-center rounded-xl border border-line bg-surface text-ink shadow-md transition hover:border-brand-500 hover:text-brand-500"
                >
                  <Camera size={15} />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    disabled={isUploadingAvatar}
                    onChange={handleAvatarFile}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold text-ink sm:text-2xl">
                    {watchedName || user?.name || "Provider Name"}
                  </h1>

                  {isVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400">
                      <CheckCircle2 size={13} />
                      Verified Provider
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-600 ring-1 ring-amber-500/30 dark:text-amber-400">
                      <AlertTriangle size={13} />
                      {status === "pending"
                        ? "Verification Pending"
                        : "Unverified"}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-muted">{user?.email}</p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span className="rounded-lg border border-line bg-surface-alt px-2.5 py-1 font-semibold capitalize text-ink">
                    Role: {user?.role || "provider"}
                  </span>
                  {watchedCategories.map((cat) => (
                    <span
                      key={cat}
                      className="rounded-lg bg-brand-500/15 px-2.5 py-1 font-semibold text-brand-600 dark:text-brand-300"
                    >
                      {cat}
                    </span>
                  ))}
                  {watchedArea && (
                    <span className="rounded-lg border border-line bg-surface-alt px-2.5 py-1 font-semibold text-ink">
                      {watchedArea}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {!isVerified && (
              <Link
                to="/provider/verification"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600"
              >
                <ShieldCheck size={16} />
                {status === "pending"
                  ? "View Verification Status"
                  : "Complete Verification"}
              </Link>
            )}
          </div>
        </div>

        {/* Profile Edit Form */}
        <form
          onSubmit={handleSubmit(onValidSubmit)}
          noValidate
          className="space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-sm transition-colors sm:p-8"
        >
          <div className="border-b border-line pb-4">
            <h2 className="text-base font-bold text-ink">
              Profile & Service Details
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Yeh details aapke provider account aur customer profile view mein
              nazar aati hain.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Full Name */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                <UserRound size={14} className="text-brand-500" />
                Full Name *
              </label>
              <input
                type="text"
                {...register("name", {
                  required: "Name zaroori hai.",
                  validate: (value) =>
                    value.trim().length >= 2 ||
                    "Name kam az kam 2 characters ka hona chahiye.",
                })}
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email (Read-only) */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                <Mail size={14} className="text-muted" />
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-line bg-surface-alt/60 px-3.5 py-2.5 text-sm text-muted opacity-80"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                <Phone size={14} className="text-brand-500" />
                Phone Number
              </label>
              <input
                type="text"
                placeholder="0300-1234567"
                {...register("phone")}
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />
            </div>

            {/* Avatar URL */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                <Camera size={14} className="text-brand-500" />
                Avatar Image URL (or upload via camera icon)
              </label>
              <input
                type="text"
                placeholder="https://res.cloudinary.com/..."
                {...register("avatar")}
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />
            </div>

            {/* Service Area & Experience */}
            <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                  <MapPin size={14} className="text-brand-500" />
                  Service Area
                </label>
                <input
                  type="text"
                  placeholder="e.g. Gulshan-e-Iqbal, Karachi"
                  {...register("serviceArea")}
                  className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                  <Clock size={14} className="text-brand-500" />
                  Exp. (Yrs)
                </label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  {...register("experienceYears")}
                  className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                />
              </div>
            </div>
          </div>

          {/* Provider Categories (Added + Add New) */}
          <div className="rounded-xl border border-line bg-surface-alt p-4 transition-colors">
            <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-ink">
              <Briefcase size={14} className="text-brand-500" />
              Your Expertise Categories
            </label>

            {/* Saved / Added Categories List */}
            {watchedCategories.length > 0 ? (
              <div className="mb-3 flex flex-wrap gap-2">
                {watchedCategories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm shadow-brand-600/20"
                  >
                    {cat}
                    <button
                      type="button"
                      onClick={() => handleRemoveCategory(cat)}
                      title={`Remove ${cat}`}
                      className="rounded-md p-0.5 text-white/80 transition hover:bg-white/20 hover:text-white cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="mb-3 text-xs text-muted">
                Abhi tak koi category add nahi ki gayi. Neeche se apni
                categories add karein.
              </p>
            )}

            {/* Add From Dropdown OR Custom Category */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) handleAddCategory(e.target.value);
                }}
                className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 cursor-pointer"
              >
                <option value="" className="bg-surface text-muted">
                  + Select from list to add...
                </option>
                {availableSuggestions.map((cat) => (
                  <option key={cat} value={cat} className="bg-surface text-ink">
                    {cat}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCategory(categoryInput);
                    }
                  }}
                  placeholder="Ya custom category likhein..."
                  className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
                />
                <button
                  type="button"
                  onClick={() => handleAddCategory(categoryInput)}
                  disabled={!categoryInput.trim()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-brand-500 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  <Plus size={15} />
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
              <FileText size={14} className="text-brand-500" />
              Bio / About Work
            </label>
            <textarea
              rows={3}
              maxLength={400}
              placeholder="Apni services aur experience ke baray mein likhein..."
              {...register("bio")}
              className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />
            <p className="mt-1 text-right text-[11px] text-muted">
              {watchedBio.length}/400
            </p>
          </div>

          <div className="flex items-center justify-end border-t border-line pt-4">
            <button
              type="submit"
              disabled={isSubmitting || isUploadingAvatar}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Save size={16} />
              {isSubmitting
                ? "Saving..."
                : isUploadingAvatar
                  ? "Uploading Photo..."
                  : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </SellerLayout>
  );
};

export default ProviderProfile;
