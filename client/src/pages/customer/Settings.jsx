import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import {
  Lock,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import CustomerLayout from "../../components/customer/CustomerLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const Settings = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      current: "",
      new: "",
      confirm: "",
    },
  });

  const newPassword = watch("new");

  const onSubmit = async (data) => {
    setFeedback({ type: "", message: "" });

    try {
      await axios.put(
        `${API_URL}/users/change-password`,
        {
          currentPassword: data.current,
          newPassword: data.new,
        },
        { withCredentials: true },
      );

      reset();
      setFeedback({
        type: "success",
        message: "Password updated successfully!",
      });
    } catch (error) {
      console.error("Password update error:", error);
      setFeedback({
        type: "error",
        message:
          error?.response?.data?.message ||
          "Failed to update password. Please check your current password.",
      });
    }
  };

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-page px-4 py-6 text-ink transition-colors sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          {/* Header */}
          <div className="mb-7">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-brand-500 dark:text-brand-400 sm:text-sm">
              Customer Dashboard
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Account Settings
            </h1>
            <p className="mt-1 text-sm text-muted">
              Keep your account secure with a strong password.
            </p>
          </div>

          {/* Feedback Alert */}
          {feedback.message && (
            <div
              role="status"
              className={`mb-5 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${
                feedback.type === "error"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              {feedback.type === "error" ? (
                <AlertCircle size={18} className="shrink-0" />
              ) : (
                <CheckCircle2 size={18} className="shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Password Card */}
          <main className="rounded-2xl border border-line bg-surface shadow-sm transition-colors">
            <div className="flex items-center gap-3 border-b border-line p-5 sm:p-6">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300">
                <Lock size={19} />
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink">Change Password</h2>
                <p className="text-xs text-muted sm:text-sm">
                  Your new password must contain at least 8 characters.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-5 p-5 sm:p-6"
            >
              {/* Current Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-ink">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter current password"
                    {...register("current", {
                      required: "Current password is required",
                    })}
                    className="w-full rounded-xl border border-line bg-surface-alt px-4 py-3 pr-12 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted transition hover:text-ink"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.current && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.current.message}
                  </p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-ink">
                  New Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  {...register("new", {
                    required: "New password is required",
                    minLength: {
                      value: 8,
                      message: "Password must be at least 8 characters",
                    },
                  })}
                  className="w-full rounded-xl border border-line bg-surface-alt px-4 py-3 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                />
                {errors.new && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.new.message}
                  </p>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-ink">
                  Confirm New Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm new password"
                  {...register("confirm", {
                    required: "Please confirm your new password",
                    validate: (value) =>
                      value === newPassword ||
                      "New password and confirm password do not match",
                  })}
                  className="w-full rounded-xl border border-line bg-surface-alt px-4 py-3 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                />
                {errors.confirm && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.confirm.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-end border-t border-line pt-5">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60 sm:w-auto"
                >
                  <Save size={17} />
                  {isSubmitting ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </main>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Settings;
