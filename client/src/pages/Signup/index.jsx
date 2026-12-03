import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import { toast } from "react-toastify";

import AuthLayout from "../../components/auth/AuthLayout.jsx";
import {
  Field,
  PasswordField,
  GoogleButton,
  OrDivider,
  SubmitButton,
  Icon,
} from "../../components/auth/AuthParts.jsx";

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState("customer");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [password, setPassword] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  const getPasswordStrength = (value) => {
    let score = 0;

    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[a-z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    return score;
  };

  const strength = getPasswordStrength(password);

  const strengthLabel = [
    "Very weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
    "Very strong",
  ][strength];

  const onSubmit = async (data) => {
    if (!acceptedTerms) {
      toast.error("Please accept the Terms & Conditions.");
      return;
    }

    try {
      const API_URL =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

      const response = await axios.post(`${API_URL}/auth/signup`, {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        role,
      });

      toast.success(response.data?.message || "Account created successfully!");

      navigate("/login");
    } catch (error) {
      const status = error.response?.status;
      const message =
        error.response?.data?.message ||
        "Something went wrong. Please try again.";

      if (status === 409) {
        setError("email", {
          type: "server",
          message: "This email is already registered.",
        });
      }

      toast.error(message);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join QuikService and get started today."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-brand-600 hover:text-brand-700"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        {/* Account Type */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-ink-900">
            I want to join as
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition ${
                role === "customer"
                  ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                  : "border-slate-200 hover:border-brand-300"
              }`}
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-100 text-brand-700">
                <Icon className="h-4 w-4">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </Icon>
              </span>

              <span>
                <span className="block text-xs font-bold text-ink-900">
                  Customer
                </span>
                <span className="block text-[10px] text-slate-500">
                  Need a service
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRole("provider")}
              className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition ${
                role === "provider"
                  ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                  : "border-slate-200 hover:border-brand-300"
              }`}
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-100 text-amber-700">
                <Icon className="h-4 w-4">
                  <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
                  <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
                </Icon>
              </span>

              <span>
                <span className="block text-xs font-bold text-ink-900">
                  Provider
                </span>
                <span className="block text-[10px] text-slate-500">
                  Offer services
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Full Name */}
        <Field
          label="Full Name"
          placeholder="Enter your full name"
          error={errors.name?.message}
          {...register("name", {
            required: "Name is required",
            minLength: {
              value: 2,
              message: "Name must be at least 2 characters",
            },
            maxLength: {
              value: 60,
              message: "Name cannot exceed 60 characters",
            },
          })}
        />

        {/* Email */}
        <Field
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Enter a valid email address",
            },
          })}
        />

        {/* Password */}
        <div>
          <PasswordField
            label="Password"
            placeholder="Create a strong password"
            error={errors.password?.message}
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters",
              },
              onChange: (e) => setPassword(e.target.value),
            })}
          />

          {/* Password Strength */}
          {password && (
            <div className="mt-1.5">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[10px] text-slate-500">
                  Password strength
                </span>
                <span className="text-[10px] font-semibold text-slate-600">
                  {strengthLabel}
                </span>
              </div>

              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div
                    key={item}
                    className={`h-1 flex-1 rounded-full ${
                      strength >= item
                        ? strength <= 2
                          ? "bg-red-500"
                          : strength <= 3
                            ? "bg-amber-500"
                            : "bg-brand-500"
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Terms */}
        <div>
          <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-brand-600"
            />

            <span>
              I agree to the{" "}
              <Link
                to="/terms"
                className="font-semibold text-brand-600 hover:underline"
              >
                Terms & Conditions
              </Link>{" "}
              and{" "}
              <Link
                to="/privacy"
                className="font-semibold text-brand-600 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>
        </div>

        {/* Submit */}
        <SubmitButton
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          Create Account
        </SubmitButton>

        <OrDivider />

        <GoogleButton />
      </form>
    </AuthLayout>
  );
}
