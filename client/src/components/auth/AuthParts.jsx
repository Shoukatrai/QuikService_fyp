import { useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export const Icon = ({ children, className = "h-5 w-5" }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export function AuthLogo({ light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
        </svg>
        <span
          className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-accent-500 ring-2 ${light ? "ring-ink-900" : "ring-white"}`}
        />
      </span>
      <span
        className={`text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink-900"}`}
      >
        Quik
        <span className={light ? "text-brand-500" : "text-brand-600"}>
          Service
        </span>
      </span>
    </span>
  );
}

export function Field({
  label,
  id,
  error,
  icon,
  trailing,
  right,
  ...inputProps
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-ink-900">
          {label}
        </label>
        {right}
      </div>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-xl border bg-white py-3 text-base text-ink-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-4 ${
            icon ? "pl-11" : "pl-4"
          } ${trailing ? "pr-12" : "pr-4"} ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-slate-300 focus:border-brand-500 focus:ring-brand-100"
          }`}
          {...inputProps}
        />
        {trailing && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {trailing}
          </div>
        )}
      </div>
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-sm font-medium text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function PasswordField(props) {
  const [show, setShow] = useState(false);
  return (
    <Field
      {...props}
      type={show ? "text" : "password"}
      icon={
        <Icon className="h-5 w-5">
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </Icon>
      }
      trailing={
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-ink-900"
          aria-label={show ? "Hide password" : "Show password"}
        >
          <Icon className="h-5 w-5">
            {show ? (
              <>
                <path d="M3 3l18 18" />
                <path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 8.5 4 9.5 6a14 14 0 0 1-3 3.8M6.2 7.6A14 14 0 0 0 2.5 12c1 2 4.5 6 9.5 6 1.5 0 2.8-.4 4-1" />
              </>
            ) : (
              <>
                <path d="M2.5 12C3.5 10 7 6 12 6s8.5 4 9.5 6c-1 2-4.5 6-9.5 6s-8.5-4-9.5-6Z" />
                <circle cx="12" cy="12" r="3" />
              </>
            )}
          </Icon>
        </button>
      }
    />
  );
}

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export function GoogleButton({
  label = "Continue with Google",
  role = "customer",
  onSuccess,
}) {
  const navigate = useNavigate();

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await axios.post(`${API_URL}/auth/google`, {
          accessToken: tokenResponse.access_token,
          role,
        });

        const { token, user } = res.data;

        const cookieOptions = {
          secure: window.location.protocol === "https:",
          sameSite: "Strict",
        };

        Cookies.set("token", token, cookieOptions);
        if (user) {
          Cookies.set("user", JSON.stringify(user), { expires: 7 });
          localStorage.setItem("user", JSON.stringify(user));
        }

        toast.success(res.data?.message || "Signed in with Google!");
        onSuccess?.(res.data);

        const targetRole = user?.role || role || "customer";
        switch (targetRole) {
          case "admin":
            navigate("/admin/dashboard");
            break;
          case "provider":
            navigate("/provider/dashboard");
            break;
          case "customer":
            navigate("/customer/dashboard");
            break;
          default:
            navigate("/");
        }
      } catch (err) {
        console.error("Google login error:", err);
        toast.error(
          err.response?.data?.message ||
            err.message ||
            "Google authentication failed.",
        );
      }
    },
    onError: () => {
      toast.error("Google sign-in was cancelled or failed.");
    },
  });

  return (
    <button
      type="button"
      onClick={() => loginWithGoogle()}
      className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-ink-900 transition-all hover:border-slate-400 hover:bg-slate-50"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M22.5 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.2-4.8 3.2-8Z"
        />
        <path
          fill="#34A853"
          d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.3 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z"
        />
        <path
          fill="#FBBC05"
          d="M5.8 14.2a6.6 6.6 0 0 1 0-4.4V7H2.1a11 11 0 0 0 0 10l3.7-2.8Z"
        />
        <path
          fill="#EA4335"
          d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4Z"
        />
      </svg>
      {label}
    </button>
  );
}
export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-sm font-medium text-slate-400">
      <span className="h-px flex-1 bg-slate-200" />
      or
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  );
}

export function SubmitButton({ loading, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-4 py-3.5 text-base font-bold text-ink-900 shadow-lg shadow-accent-500/40 transition-all hover:-translate-y-0.5 hover:bg-accent-400 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading && (
        <svg
          className="h-5 w-5 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="3"
            opacity=".25"
          />
          <path
            d="M21 12a9 9 0 0 0-9-9"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
