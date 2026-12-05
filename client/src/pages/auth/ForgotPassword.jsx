import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import { toast } from "react-toastify";
import { Mail, ArrowLeft, CheckCircle2, KeyRound } from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const ForgotPassword = () => {
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: "" },
  });

  const onSubmit = async (data) => {
    const cleanEmail = data.email.trim().toLowerCase();

    try {
      const res = await axios.post(`${API_URL}/auth/forgot-password`, {
        email: cleanEmail,
      });

      setSubmittedEmail(cleanEmail);
      toast.success(
        res.data?.message || "Password reset instructions sent to your email.",
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Could not send reset link. Please try again.",
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-700"
        >
          <ArrowLeft size={14} />
          Back to Sign In
        </Link>

        <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <KeyRound size={22} />
        </div>

        <h1 className="mt-4 text-2xl font-extrabold text-ink-900">
          Forgot Password?
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Enter your registered email address and we will send you a link to
          reset your password.
        </p>

        {submittedEmail ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0 text-emerald-600"
              />
              <div>
                <h2 className="text-sm font-bold text-emerald-900">
                  Check your inbox
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                  If an account is linked with{" "}
                  <span className="font-bold">{submittedEmail}</span>, a
                  password reset link has been sent. It expires in 15 minutes.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSubmittedEmail("")}
              className="mt-4 text-xs font-bold text-brand-700 underline hover:text-brand-800"
            >
              Try a different email
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-6 space-y-4"
          >
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-xs font-bold uppercase tracking-wide text-slate-700"
              >
                Email Address *
              </label>
              <div className="relative mt-1.5">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="forgot-email"
                  type="email"
                  placeholder="you@example.com"
                  {...register("email", {
                    required: "Email address is required.",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address.",
                    },
                  })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs font-semibold text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 disabled:opacity-60"
            >
              {isSubmitting ? "Sending Reset Link..." : "Send Reset Link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
