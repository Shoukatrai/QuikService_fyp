import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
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
  const [searchParams] = useSearchParams();
  const initialRole =
    searchParams.get("role") === "provider" ? "provider" : "customer";

  const [role, setRole] = useState(initialRole);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [password, setPassword] = useState("");

  useEffect(() => {
    const queryRole = searchParams.get("role");
    if (queryRole === "provider" || queryRole === "customer") {
      setRole(queryRole);
    }
  }, [searchParams]);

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
            className="font-bold text-brand-500 transition-colors hover:text-brand-300 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        {/* Account Type */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-ink">
            I want to join as
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                role === "customer"
                  ? "border-brand-500 bg-brand-500/15 ring-1 ring-brand-500"
                  : "border-line bg-surface-alt hover:border-brand-400/50"
              }`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors ${
                  role === "customer"
                    ? "bg-brand-500 text-white"
                    : "bg-brand-500/15 text-brand-400"
                }`}
              >
                <Icon className="h-4 w-4">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </Icon>
              </span>

              <span>
                <span className="block text-xs font-bold text-ink">
                  Customer
                </span>
                <span className="block text-[10px] text-muted">
                  Need a service
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRole("provider")}
              className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                role === "provider"
                  ? "border-brand-500 bg-brand-500/15 ring-1 ring-brand-500"
                  : "border-line bg-surface-alt hover:border-brand-400/50"
              }`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors ${
                  role === "provider"
                    ? "bg-brand-500 text-white"
                    : "bg-brand-500/15 text-brand-300"
                }`}
              >
                <Icon className="h-4 w-4">
                  <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
                  <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
                </Icon>
              </span>

              <span>
                <span className="block text-xs font-bold text-ink">
                  Provider
                </span>
                <span className="block text-[10px] text-muted">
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
                <span className="text-[10px] text-muted">
                  Password strength
                </span>
                <span className="text-[10px] font-semibold text-ink">
                  {strengthLabel}
                </span>
              </div>

              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div
                    key={item}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      strength >= item
                        ? strength <= 2
                          ? "bg-rose-500"
                          : strength <= 3
                            ? "bg-amber-400"
                            : "bg-brand-500"
                        : "bg-line"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Terms */}
        <div>
          <label className="flex cursor-pointer items-start gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 rounded border-line bg-surface-alt accent-brand-500"
            />

            <span>
              I agree to the{" "}
              <Link
                to="/terms"
                className="font-semibold text-brand-500 transition-colors hover:text-brand-300 hover:underline"
              >
                Terms & Conditions
              </Link>{" "}
              and{" "}
              <Link
                to="/privacy"
                className="font-semibold text-brand-500 transition-colors hover:text-brand-300 hover:underline"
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