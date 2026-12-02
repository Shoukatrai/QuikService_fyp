import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout.jsx";
import { Field, PasswordField, GoogleButton, OrDivider, SubmitButton, Icon } from "../../components/auth/AuthParts.jsx";

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "", remember: true });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const validate = () => {
    const err = {};
    if (!EMAIL_RE.test(form.email.trim())) err.email = "Enter a valid email address.";
    if (!form.password) err.password = "Enter your password.";
    return err;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length) return;

    setLoading(true);
    // TODO: POST /api/auth/login  → token save karo → role ke mutabiq dashboard par bhejo
    console.log("login", { email: form.email, remember: form.remember });
    setTimeout(() => setLoading(false), 800);
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your bookings and jobs."
      footer={
        <>
          New to QuikService?{" "}
          <Link to="/signup" className="font-bold text-brand-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <GoogleButton label="Continue with Google" />
      <OrDivider />

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field
          label="Email"
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={set("email")}
          error={errors.email}
          icon={
            <Icon>
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </Icon>
          }
        />

        <PasswordField
          label="Password"
          id="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          right={
            <Link to="/forgot-password" className="text-sm font-semibold text-brand-700 hover:underline">
              Forgot password?
            </Link>
          }
        />

        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={form.remember}
            onChange={set("remember")}
            className="h-4 w-4 rounded border-slate-300 accent-brand-600"
          />
          Keep me logged in
        </label>

        <SubmitButton loading={loading}>{loading ? "Logging in..." : "Login"}</SubmitButton>
      </form>
    </AuthLayout>
  );
}