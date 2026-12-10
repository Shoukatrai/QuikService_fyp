import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import axios from "axios";
import Cookies from "js-cookie";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Camera,
  CheckCircle2,
  Save,
  ShieldCheck,
} from "lucide-react";
import CustomerLayout from "../../components/customer/CustomerLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function CustomerProfile() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state?.user?.user);

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [imgError, setImgError] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting: savingProfile },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
    },
  });

  const watchedName = watch("name");
  const watchedEmail = watch("email");

  useEffect(() => {
    const existingAvatar = user?.avatar || "";

    reset({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      address: user?.address || "",
    });

    setAvatarPreview(existingAvatar);
    setImgError(false);
  }, [user, reset]);

  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const showBanner = (type, message) => {
    setFeedback({ type, message });
  };

  const uploadImage = async (file = avatarFile) => {
    if (!file) return user?.avatar || "";

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      throw new Error(
        "Missing VITE_CLOUDINARY_CLOUD_NAME or VITE_CLOUDINARY_UPLOAD_PRESET in .env",
      );
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
      formData.append("folder", "quikservice/avatars");

      const { data } = await axios.post(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        formData,
      );

      if (!data?.secure_url) {
        throw new Error("Cloudinary did not return a secure_url");
      }

      setAvatarPreview(data.secure_url);
      setImgError(false);
      return data.secure_url;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showBanner("error", "Please select a valid image file (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      showBanner("error", "Image size must be under 3 MB.");
      return;
    }

    setFeedback({ type: "", message: "" });
    setAvatarFile(file);
    setImgError(false);
    setAvatarPreview(URL.createObjectURL(file));

    if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET) {
      try {
        await uploadImage(file);
      } catch (error) {
        console.error("Avatar upload failed:", error);
        showBanner(
          "error",
          error?.message || "Failed to upload image to Cloudinary.",
        );
      }
    }
  };

  const onSaveProfile = async (data) => {
    setFeedback({ type: "", message: "" });

    try {
      let avatarUrl = user?.avatar || "";

      if (avatarFile) {
        avatarUrl = await uploadImage(avatarFile);
      } else if (avatarPreview && !avatarPreview.startsWith("blob:")) {
        avatarUrl = avatarPreview;
      }

      const payload = {
        name: data.name.trim(),
        phone: (data.phone || "").trim(),
        address: (data.address || "").trim(),
        avatar: avatarUrl,
      };

      const token = Cookies.get("token");
      const response = await axios.put(`${API_URL}/profile`, payload, {
        withCredentials: true,
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const updatedUser = response.data?.user ||
        response.data?.data || {
          ...user,
          ...payload,
        };

      dispatch({ type: "user/setUser", payload: updatedUser });
      setAvatarFile(null);
      if (avatarUrl) {
        setAvatarPreview(avatarUrl);
      }
      showBanner("success", "Profile details updated successfully.");
    } catch (error) {
      console.error("Profile update failed:", error);
      showBanner(
        "error",
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update profile.",
      );
    }
  };

  const displayName = watchedName || user?.name || "Customer";
  const showAvatar = Boolean(avatarPreview) && !imgError;
  const isBusy = savingProfile || uploadingImage;

  return (
    <CustomerLayout>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 text-ink sm:px-6 lg:px-8 lg:py-8">
        {/* Top Banner / Profile Summary Card */}
        <div className="relative overflow-hidden rounded-3xl border border-line bg-surface/95 p-5 shadow-xl shadow-navy-950/10 dark:shadow-navy-950/50 sm:p-7">
          <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-brand-500/15 blur-[100px]" />

          <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
            {/* Avatar with Upload Trigger */}
            <div className="relative">
              <div className="h-20 w-20 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-500/30 ring-4 ring-surface sm:h-24 sm:w-24">
                {showAvatar ? (
                  <img
                    src={avatarPreview}
                    alt={displayName}
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="grid h-full w-full place-items-center text-2xl font-extrabold text-white sm:text-3xl">
                    {getInitials(displayName)}
                  </span>
                )}
              </div>

              <label
                htmlFor="avatar-upload"
                title="Change profile photo"
                className="absolute -bottom-2 -right-2 grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-line bg-surface text-brand-500 shadow-md transition hover:border-brand-500 hover:bg-surface-alt dark:text-brand-300"
              >
                <Camera size={16} />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={handleAvatarChange}
                  className="sr-only"
                />
              </label>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                  {displayName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-0.5 text-xs font-bold capitalize text-brand-600 dark:text-brand-300">
                  <ShieldCheck size={13} />
                  {user?.role || "customer"}
                </span>
              </div>

              <p className="mt-1 text-sm text-muted">
                {watchedEmail || "No email provided"}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {uploadingImage
                  ? "Uploading photo to Cloudinary..."
                  : "Manage your personal details and service address."}
              </p>
            </div>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback.message && (
          <div
            role="status"
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "error"
                ? "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-300"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            <CheckCircle2 size={18} className="shrink-0" />
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Personal Information Form */}
        <form
          onSubmit={handleSubmit(onSaveProfile)}
          noValidate
          className="rounded-3xl border border-line bg-surface/95 p-5 shadow-xl shadow-navy-950/10 dark:shadow-navy-950/50 sm:p-6"
        >
          <h2 className="text-lg font-bold text-ink">Personal Information</h2>
          <p className="mt-0.5 text-xs text-muted sm:text-sm">
            Update your contact info and address used for booking confirmations.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Full Name
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="text"
                  placeholder="Your full name"
                  {...register("name", {
                    required: "Full name is required",
                    minLength: {
                      value: 2,
                      message: "Name must be at least 2 characters",
                    },
                  })}
                  className="w-full rounded-xl border border-line bg-surface-alt py-2.5 pl-10 pr-3.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-red-500">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="email"
                  disabled
                  {...register("email")}
                  className="w-full cursor-not-allowed rounded-xl border border-line bg-surface-alt/60 py-2.5 pl-10 pr-3.5 text-sm text-muted outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Phone Number
              </label>
              <div className="relative">
                <Phone
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="tel"
                  placeholder="+92 300 1234567"
                  {...register("phone", {
                    pattern: {
                      value: /^[0-9+\-\s()]{7,20}$/,
                      message: "Enter a valid phone number",
                    },
                  })}
                  className="w-full rounded-xl border border-line bg-surface-alt py-2.5 pl-10 pr-3.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-xs font-medium text-red-500">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Address
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="text"
                  placeholder="Street, block, area, Karachi"
                  {...register("address", {
                    required: "Address is required",
                  })}
                  className="w-full rounded-xl border border-line bg-surface-alt py-2.5 pl-10 pr-3.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                />
              </div>
              {errors.address && (
                <p className="mt-1 text-xs font-medium text-red-500">
                  {errors.address.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-400 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:from-brand-600 hover:to-brand-500 disabled:opacity-60"
            >
              <Save size={16} />
              {uploadingImage
                ? "Uploading Photo..."
                : savingProfile
                  ? "Saving..."
                  : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </CustomerLayout>
  );
}
